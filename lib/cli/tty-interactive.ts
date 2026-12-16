import process from 'node:process'

import * as p from '@clack/prompts'

import {
	isFindPyInteractiveAvailable,
} from './env'
import type {
	IFindPyParsedYargs,
} from './yargs-setting'

/**
 * 決定搜尋起始目錄 (Resolve Cwd)：--cwd 明確指定時直接沿用；
 * 未指定且互動可用時詢問是否輸入，不輸入（含取消、否與空白）
 * 則從目前路徑開始搜尋；非互動環境不詢問以免阻塞 CI
 *
 * @param parsed - yargs 解析結果；cwd、json 與 interactive 皆取自於此
 * @returns 生效的搜尋起始目錄
 */
export async function resolveFindPyCwd(parsed: IFindPyParsedYargs): Promise<string>
{
	if (parsed.cwd?.length)
	{
		return parsed.cwd
	}

	/** JSON 模式為機器輸出，無人回應詢問，直接取目前路徑 */
	if (parsed.json || !isFindPyInteractiveAvailable(parsed))
	{
		return process.cwd()
	}

	const shouldInput = await p.confirm({
		message: 'Input cwd explicitly?',
		initialValue: false,
	})

	/** 取消（Ctrl+C）與否皆從目前路徑開始搜尋 */
	if (p.isCancel(shouldInput) || !shouldInput)
	{
		return process.cwd()
	}

	const input = await p.text({
		message: 'Working directory',
		placeholder: process.cwd(),
	})

	/** 取消、空白輸入皆回退目前路徑，使詢問永遠可安全跳過 */
	if (p.isCancel(input) || !input?.trim())
	{
		return process.cwd()
	}

	return input.trim()
}
