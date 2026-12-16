import process from 'node:process'

import {
	spawn,
} from 'node:child_process'

import * as p from '@clack/prompts'

import {
	basename,
} from 'upath2'

import {
	getFindPyUvBinNames,
} from '../candidates'
import {
	formatFindPyPip,
} from '../format'
import {
	EnumFindPyPipKind,
	type IFindPyPipMatch,
	type IFindPyResult,
} from '../types'
import {
	isFindPyInteractiveAvailable,
} from './env'
import type {
	IFindPyParsedYargs,
} from './yargs-setting'

/**
 * 建立 uv pip 方案 (Create Uv Option)：
 * 以 uv 代為呼叫 pip
 *
 * @param executable - uv 執行檔路徑
 * @returns uv pip 方案
 */
function createFindPyUvOption(executable: string): IFindPyPipMatch
{
	return {
		kind: EnumFindPyPipKind.Uv,
		executable,
		args: ['pip'],
	}
}

/**
 * 建立傳統的 python -m pip 方案 (Create Module Option)
 *
 * @param executable - python 執行檔路徑
 * @returns python -m pip 方案
 */
function createFindPyModuleOption(executable: string): IFindPyPipMatch
{
	return {
		kind: EnumFindPyPipKind.Module,
		executable,
		args: ['-m', 'pip'],
	}
}

/**
 * 建立可轉發的 pip 方案清單 (Build Pip Options)：
 * 偵測到 pip 時依其決定——uv pip 附帶傳統的 python -m pip 兩者可選，
 * python -m pip 僅此一項；未偵測到 pip（null）時列出所有可用的 uv 與
 * python（涵蓋專案內、環境變數與系統來源的探測命中），不以 venv 存在與否過濾
 *
 * @param result - 偵測結果
 * @returns 可轉發的方案清單，全部落空為空陣列
 */
export function buildFindPyPipOptions(result: IFindPyResult): IFindPyPipMatch[]
{
	const {
		pip,
		python,
		uv,
		probed,
		system,
	} = result

	/** 偵測到 pip 方案時只呈現對應方案，不展開其餘候選 */
	if (pip && python)
	{
		if (pip.kind === EnumFindPyPipKind.Uv)
		{
			return [
				pip,
				createFindPyModuleOption(python.path),
			]
		}

		return [pip]
	}

	const uvBinNames = new Set(getFindPyUvBinNames(system.platform).map(name => name.toLowerCase()))
	const options: IFindPyPipMatch[] = []
	const seen = new Set<string>()

	function add(option: IFindPyPipMatch): void
	{
		/** Windows 路徑不區分大小寫，其餘平台保留原樣 */
		const executable = system.platform === 'win32'
			? option.executable.toLowerCase()
			: option.executable
		const key = `${option.kind} ${executable}`

		if (!seen.has(key))
		{
			seen.add(key)
			options.push(option)
		}
	}

	if (uv)
	{
		add(createFindPyUvOption(uv.path))
	}

	/** 探測記錄僅涵蓋 python 與 uv 的候選：uv 檔名歸 uv，其餘歸 python */
	for (const probe of probed)
	{
		if (!probe.found)
		{
			continue
		}

		const isUv = uvBinNames.has(basename(probe.path).toLowerCase())

		add(isUv
			? createFindPyUvOption(probe.path)
			: createFindPyModuleOption(probe.path))
	}

	return options
}

/**
 * 比對偵測到的 pip 方案 (Match Detected Pip)：以形式與執行檔定位對應選項
 *
 * @param options - 可轉發的方案清單
 * @param pip - 偵測到的 pip 方案
 * @returns 對應的方案，無符合為 null
 */
function matchFindPyPipOption(options: readonly IFindPyPipMatch[], pip: IFindPyPipMatch): IFindPyPipMatch | null
{
	return options.find(option =>
		option.kind === pip.kind
		&& option.executable === pip.executable
		&& option.args.join(' ') === pip.args.join(' '),
	) ?? null
}

/**
 * 詢問 pip 方案 (Prompt Pip Scheme)：以互動選單列出方案並預選給定方案
 *
 * @param options - 可轉發的方案清單
 * @param initial - 預選方案
 * @returns 使用者選取的方案；取消（Ctrl+C）為 null
 */
async function promptFindPyPipOption(
	options: readonly IFindPyPipMatch[],
	initial: IFindPyPipMatch,
): Promise<IFindPyPipMatch | null>
{
	const selected = await p.select({
		message: 'Select pip scheme',
		options: options.map(option => ({
			value: option,
			label: `${formatFindPyPip(option)}  ${option.executable}`,
		})),
		initialValue: initial,
	})

	return p.isCancel(selected) ? null : selected
}

/**
 * 列出 pip 方案 (List Pip Options)：未偵測到 pip 且無法互動時顯示可選方案
 *
 * @param options - 可轉發的方案清單
 */
function printFindPyPipOptions(options: readonly IFindPyPipMatch[]): void
{
	console.log('pip options:')

	for (const option of options)
	{
		console.log(`  ${formatFindPyPip(option)}  ${option.executable}`)
	}
}

/**
 * 決定要轉發的 pip 方案 (Resolve Pip Option)：
 * 方案僅一項時直接採用不詢問；偵測到 uv pip 時可於互動下於兩者間選擇，
 * `--yes` 與非互動環境則沿用偵測結果；未偵測到 pip 時強制顯示所有可用方案——
 * 互動下詢問，無法互動則顯示後交由呼叫端以 exit 1 結束
 *
 * @param parsed - yargs 解析結果；yes、json 與 interactive 決定詢問可用性
 * @param result - 偵測結果
 * @returns 要轉發的方案；無可用方案或無法決定為 null
 */
export async function resolveFindPyPipOption(
	parsed: IFindPyParsedYargs,
	result: IFindPyResult,
): Promise<IFindPyPipMatch | null>
{
	const options = buildFindPyPipOptions(result)

	if (options.length === 0)
	{
		console.error('find-py-cli: no pip option available (no python / uv detected)')
		return null
	}

	/** JSON 模式為機器輸出，不混入詢問 */
	const interactive = parsed.json !== true && isFindPyInteractiveAvailable(parsed)

	if (!result.pip)
	{
		if (!interactive)
		{
			printFindPyPipOptions(options)
			console.error('find-py-cli: pip scheme not detected; interactive prompts unavailable, exit 1')
			return null
		}

		return await promptFindPyPipOption(options, options[0])
	}

	/** 只有一個方案時不詢問 */
	if (options.length === 1)
	{
		return options[0]
	}

	const preferred = matchFindPyPipOption(options, result.pip) ?? options[0]

	/** `--yes` 與非互動環境皆直接採用偵測到的方案，不詢問 */
	if (parsed.yes === true || !interactive)
	{
		return preferred
	}

	return await promptFindPyPipOption(options, preferred)
}

/** 顯示用的參數引號 (Quote Arg)：僅供印出，實際啟動以參數陣列傳遞不经 shell */
function quoteFindPyArg(arg: string): string
{
	return /[\s"]/.test(arg)
		? `"${arg.replace(/"/g, '\\"')}"`
		: arg
}

/**
 * 轉發 pip 指令 (Forward Pip Command)：印出生效 cwd 與完整指令後，
 * 以參數陣列直接啟動子行程（不经 shell），回傳其結束碼
 *
 * @param cwd - 生效的工作目錄
 * @param option - 採用的 pip 方案
 * @param forwarded - 轉發給 pip 的參數
 * @returns 子行程結束碼，啟動失敗為 1
 */
export function forwardFindPyPip(
	cwd: string,
	option: IFindPyPipMatch,
	forwarded: readonly string[],
): Promise<number>
{
	const args = [...option.args, ...forwarded]
	const command = [option.executable, ...args]

	console.log(`cwd: ${cwd}`)
	console.log(`$ ${command.map(quoteFindPyArg).join(' ')}`)

	return new Promise((resolve) =>
	{
		const child = spawn(option.executable, args, {
			cwd,
			stdio: 'inherit',
		})

		/** 啟動失敗（如路徑失效）以錯誤訊息回報，結束碼 1 */
		child.on('error', (error) =>
		{
			console.error(`find-py-cli: failed to run pip: ${error.message}`)
			resolve(1)
		})

		child.on('exit', (code) =>
		{
			resolve(code ?? 1)
		})
	})
}
