import * as p from '@clack/prompts'

import {
	EnumFindPyPipKind,
	EnumFindPyRunKind,
	type IFindPyPipMatch,
	type IFindPyResult,
	type IFindPyRunMatch,
} from '../types'
import {
	isFindPyInteractiveAvailable,
} from './env'
import {
	forwardFindPyCommand,
} from './forward'
import {
	buildFindPyPipOptions,
} from './pip'
import type {
	IFindPyParsedYargs,
} from './yargs-setting'

/**
 * 格式化 run 方案 (Format Run Scheme)：供選單與清單顯示
 *
 * @param option - run 方案
 * @returns 顯示標籤：uv 方案為 `uv run`，python 方案為 `python`
 */
function formatFindPyRun(option: IFindPyRunMatch): string
{
	return option.kind === EnumFindPyRunKind.Uv
		? 'uv run'
		: 'python'
}

/**
 * 建立頂層 run 方案 (Build Run Options)：
 * 依 uv 優先序列出偵測到的 uv 與 python，皆未偵測為空陣列
 *
 * @param result - 偵測結果
 * @returns run 方案清單，最多兩項且 uv 在前
 */
function buildFindPyRunOptions(result: IFindPyResult): IFindPyRunMatch[]
{
	const options: IFindPyRunMatch[] = []

	if (result.uv)
	{
		options.push({
			kind: EnumFindPyRunKind.Uv,
			executable: result.uv.path,
		})
	}

	if (result.python)
	{
		options.push({
			kind: EnumFindPyRunKind.Python,
			executable: result.python.path,
		})
	}

	return options
}

/**
 * 轉換候選為 run 方案 (Convert Candidate To Run Scheme)：
 * 候選的 executable 即可執行檔本身，uv 形式以 `uv run` 執行，其餘直接以 python 執行
 *
 * @param option - 偵測到的候選方案
 * @returns 對應的 run 方案
 */
function toFindPyRunMatch(option: IFindPyPipMatch): IFindPyRunMatch
{
	return {
		kind: option.kind === EnumFindPyPipKind.Uv
			? EnumFindPyRunKind.Uv
			: EnumFindPyRunKind.Python,
		executable: option.executable,
	}
}

/**
 * 詢問 run 方案 (Prompt Run Scheme)：以互動選單列出方案；
 * 未給定 initial 時不設預選，必須由使用者明確選擇，取消回傳 null
 *
 * @param options - 可選的 run 方案
 * @param initial - 預選方案；省略表示不使用預設值
 * @returns 使用者選取的方案；取消（Ctrl+C）為 null
 */
async function promptFindPyRunOption(
	options: readonly IFindPyRunMatch[],
	initial?: IFindPyRunMatch,
): Promise<IFindPyRunMatch | null>
{
	const selected = await p.select({
		message: 'Select run scheme',
		options: options.map(option => ({
			value: option,
			label: `${formatFindPyRun(option)}  ${option.executable}`,
		})),
		initialValue: initial,
	})

	return p.isCancel(selected) ? null : selected
}

/**
 * 列出 run 方案 (List Run Options)：兩者皆未偵測且無法互動時顯示可選方案
 *
 * @param options - 可選的 run 方案
 */
function printFindPyRunOptions(options: readonly IFindPyRunMatch[]): void
{
	console.log('run options:')

	for (const option of options)
	{
		console.log(`  ${formatFindPyRun(option)}  ${option.executable}`)
	}
}

/**
 * 決定要執行的 run 方案 (Resolve Run Scheme)：
 * 方案僅一項時直接採用不詢問；uv 與 python 皆存在時可於互動下於兩者間選擇，
 * `--yes` 與非互動環境則以 uv 優先直接執行；兩者皆未偵測時列出所有其他可用方案——
 * 互動下必須明確選擇（不設預選），無法互動則顯示後交由呼叫端以 exit 1 結束
 *
 * @param parsed - yargs 解析結果；yes、json 與 interactive 決定詢問可用性
 * @param result - 偵測結果
 * @returns 要執行的 run 方案；無可用方案或無法決定為 null
 */
export async function resolveFindPyRunOption(
	parsed: IFindPyParsedYargs,
	result: IFindPyResult,
): Promise<IFindPyRunMatch | null>
{
	const options = buildFindPyRunOptions(result)

	/** JSON 模式為機器輸出，不混入詢問 */
	const interactive = parsed.json !== true && isFindPyInteractiveAvailable(parsed)

	/** uv 與 python 皆未偵測：改列其餘可用方案，不走頂層方案流程 */
	if (options.length === 0)
	{
		/** 無 python 時 pip 方案必不存在，pip 候選建構回傳的即為探測命中的全部 uv 與 python */
		const candidates = buildFindPyPipOptions(result).map(toFindPyRunMatch)

		if (candidates.length === 0)
		{
			console.error('find-py-cli: no run option available (no python / uv detected)')
			return null
		}

		/** 無法互動時顯示方案後交由呼叫端以 exit 1 結束 */
		if (!interactive)
		{
			printFindPyRunOptions(candidates)
			console.error('find-py-cli: run scheme not detected; interactive prompts unavailable, exit 1')
			return null
		}

		/** 不設預選：必須由使用者明確選擇，取消不回退預設值 */
		return await promptFindPyRunOption(candidates)
	}

	/** 只有一個方案時不詢問 */
	if (options.length === 1)
	{
		return options[0]
	}

	/** `--yes` 與非互動環境皆直接採用清單首位（uv 優先），不詢問 */
	if (parsed.yes === true || !interactive)
	{
		return options[0]
	}

	return await promptFindPyRunOption(options, options[0])
}

/**
 * 轉發 run 指令 (Forward Run Command)：uv 方案以 `uv run` 承接參數，
 * python 方案直接以參數執行；回傳子行程結束碼
 *
 * @param cwd - 生效的工作目錄
 * @param option - 採用的 run 方案
 * @param argv - 轉發給 run 的參數
 * @returns 子行程結束碼，啟動失敗為 1
 */
export function forwardFindPyRun(
	cwd: string,
	option: IFindPyRunMatch,
	argv: readonly string[],
): Promise<number>
{
	const args = option.kind === EnumFindPyRunKind.Uv
		? ['run', ...argv]
		: [...argv]

	return forwardFindPyCommand(cwd, option.executable, args, option.kind)
}
