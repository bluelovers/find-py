import {
	EnumFindPyPipKind,
	EnumFindPyRunKind,
	EnumFindPySchemeName,
	type IFindPyPipMatch,
	type IFindPyResult,
	type IFindPyRunMatch,
} from '../types'
import {
	forwardFindPyCommand,
} from './forward'
import {
	buildFindPyPipOptions,
} from './pip'
import {
	decideFindPySelectOption,
	isFindPyPromptAvailable,
	promptFindPySelectOption,
	reportFindPySelectMissing,
	reportFindPySelectUnavailable,
	type IFindPySelectScheme,
} from './select'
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
	const scheme: IFindPySelectScheme<IFindPyRunMatch> = {
		name: EnumFindPySchemeName.Run,
		format: formatFindPyRun,
	}
	const options = buildFindPyRunOptions(result)

	/** JSON 模式為機器輸出，不混入詢問 */
	const interactive = isFindPyPromptAvailable(parsed)

	/** uv 與 python 皆未偵測：改列其餘可用方案，不走頂層方案流程 */
	if (options.length === 0)
	{
		/** 無 python 時 pip 方案必不存在，pip 候選建構回傳的即為探測命中的全部 uv 與 python */
		const candidates = buildFindPyPipOptions(result).map(toFindPyRunMatch)

		if (candidates.length === 0)
		{
			reportFindPySelectMissing(scheme.name)
			return null
		}

		/** 無法互動時顯示方案後交由呼叫端以 exit 1 結束 */
		if (!interactive)
		{
			reportFindPySelectUnavailable(scheme, candidates)
			return null
		}

		/** 不設預選：必須由使用者明確選擇，取消不回退預設值 */
		return await promptFindPySelectOption(scheme, candidates)
	}

	return await decideFindPySelectOption(scheme, parsed, options, options[0])
}

/**
 * 轉發 run 指令 (Forward Run Command)：uv 方案以 `uv run` 承接參數，
 * python 方案直接以參數執行；回傳子行程結束碼
 *
 * @param cwd - 生效的工作目錄
 * @param option - 採用的 run 方案
 * @param argv - 轉發給 run 的參數
 * @param parsed - yargs 解析結果；dry-run 決定僅印出指令不執行
 * @returns 子行程結束碼；dry-run 為 0，啟動失敗為 1
 */
export function forwardFindPyRun(
	cwd: string,
	option: IFindPyRunMatch,
	argv: readonly string[],
	parsed: IFindPyParsedYargs,
): Promise<number>
{
	const args = option.kind === EnumFindPyRunKind.Uv
		? ['run', ...argv]
		: [...argv]

	return forwardFindPyCommand(cwd, option.executable, args, option.kind, parsed)
}
