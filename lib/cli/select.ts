import * as p from '@clack/prompts'
import type {
	Option,
} from '@clack/prompts'

import {
	EnumFindPySchemeName,
} from '../types'
import {
	isFindPyInteractiveAvailable,
} from './env'
import type {
	IFindPyParsedYargs,
} from './yargs-setting'

/** 可選方案 (Selectable Option)：以執行檔顯示與啟動的方案共通形狀 */
export interface IFindPySelectOption {
	/** 執行的可執行檔 */
	executable: string
}

/** 方案識別 (Select Scheme)：名稱供訊息顯示，format 供方案標籤 */
export interface IFindPySelectScheme<T extends IFindPySelectOption> {
	/** 方案名稱：詢問、清單與錯誤訊息的顯示主體 */
	name: EnumFindPySchemeName
	/** 方案顯示標籤 */
	format: (option: T) => string
}

/**
 * 方案顯示標籤 (Option Label)：形式標籤與執行檔以雙空白分隔
 *
 * @param scheme - 方案識別
 * @param option - 方案
 * @returns 顯示標籤
 */
function formatFindPySelectLabel<T extends IFindPySelectOption>(
	scheme: IFindPySelectScheme<T>,
	option: T,
): string
{
	return `${scheme.format(option)}  ${option.executable}`
}

/**
 * 是否可詢問方案 (Prompt Available)：JSON 模式為機器輸出不混入詢問，
 * 其餘依互動可用性判定
 *
 * @param parsed - yargs 解析結果
 * @returns 是否可顯示互動詢問
 */
export function isFindPyPromptAvailable(parsed: IFindPyParsedYargs): boolean
{
	return parsed.json !== true && isFindPyInteractiveAvailable(parsed)
}

/**
 * 詢問方案 (Prompt Option)：以互動選單列出方案；
 * 未給定 initial 時不設預選，必須由使用者明確選擇，取消回傳 null
 *
 * @param scheme - 方案識別
 * @param options - 可選的方案清單
 * @param initial - 預選方案；省略表示不使用預設值
 * @returns 使用者選取的方案；取消（Ctrl+C）為 null
 */
export async function promptFindPySelectOption<T extends IFindPySelectOption>(
	scheme: IFindPySelectScheme<T>,
	options: readonly T[],
	initial?: T,
): Promise<T | null>
{
	const selected = await p.select({
		message: `Select ${scheme.name} scheme`,
		/**
		 * clack 的 Option 以 Value 的條件型別定義，泛型 Value 未解析時結構檢查無法通過；
		 * 兩分支皆接受本標籤形狀（value 與必填 label），故於此邊界以斷言通過
		 */
		options: options.map(option => ({
			value: option,
			label: formatFindPySelectLabel(scheme, option),
		})) as unknown as Option<T>[],
		initialValue: initial,
	})

	return p.isCancel(selected) ? null : selected
}

/**
 * 列出方案 (List Options)：以 `${name} options:` 標頭列出全部方案
 *
 * @param scheme - 方案識別
 * @param options - 可選的方案清單
 */
function printFindPySelectOptions<T extends IFindPySelectOption>(
	scheme: IFindPySelectScheme<T>,
	options: readonly T[],
): void
{
	console.log(`${scheme.name} options:`)

	for (const option of options)
	{
		console.log(`  ${formatFindPySelectLabel(scheme, option)}`)
	}
}

/**
 * 報告無可用方案 (Report Missing Option)：印出錯誤，
 * 交由呼叫端以 exit 1 結束
 *
 * @param name - 方案名稱
 */
export function reportFindPySelectMissing(name: EnumFindPySchemeName): void
{
	console.error(`find-py-cli: no ${name} option available (no python / uv detected)`)
}

/**
 * 報告方案未偵測且無法互動 (Report Unavailable Option)：列出全部方案與錯誤，
 * 交由呼叫端以 exit 1 結束
 *
 * @param scheme - 方案識別
 * @param options - 可選的方案清單
 */
export function reportFindPySelectUnavailable<T extends IFindPySelectOption>(
	scheme: IFindPySelectScheme<T>,
	options: readonly T[],
): void
{
	printFindPySelectOptions(scheme, options)
	console.error(`find-py-cli: ${scheme.name} scheme not detected; interactive prompts unavailable, exit 1`)
}

/**
 * 決定方案 (Decide Option)：方案僅一項時直接採用不詢問；
 * `--yes` 與非互動環境直接採用首選，其餘交由互動選單詢問
 *
 * @param scheme - 方案識別
 * @param parsed - yargs 解析結果；yes 決定是否跳過詢問
 * @param options - 可選的方案清單，至少一項
 * @param preferred - 首選方案
 * @returns 直接採用或使用者選取的方案；取消（Ctrl+C）為 null
 */
export async function decideFindPySelectOption<T extends IFindPySelectOption>(
	scheme: IFindPySelectScheme<T>,
	parsed: IFindPyParsedYargs,
	options: readonly T[],
	preferred: T,
): Promise<T | null>
{
	/** 只有一個方案時不詢問 */
	if (options.length === 1)
	{
		return options[0]
	}

	/** `--yes` 與非互動環境皆直接採用首選，不詢問 */
	if (parsed.yes === true || !isFindPyPromptAvailable(parsed))
	{
		return preferred
	}

	return await promptFindPySelectOption(scheme, options, preferred)
}
