#!/usr/bin/env node
import process from 'node:process'

import { EnumFindPySchemeName, IFindPyResult } from '../lib/types'
import { detectFindPy } from '../lib/detect'
import {
	printFindPyResult,
} from '../lib/cli/print'
import {
	forwardFindPyPip,
	resolveFindPyPipOption,
} from '../lib/cli/pip'
import {
	forwardFindPyRun,
	resolveFindPyRunOption,
} from '../lib/cli/run'
import {
	resolveFindPyCwd,
} from '../lib/cli/tty-interactive'
import {
	getFindPyForwardedArgs,
	parseCliArgs,
	type IFindPyParsedYargs,
} from '../lib/cli/yargs-setting'

/**
 * 轉發子指令 (Forward Subcommand)：解析方案後轉發位置令牌與 `--` 參數；
 * 無可用方案以 exit 1 結束，否則以子行程結束碼結束
 *
 * @param cwd - 生效的工作目錄
 * @param parsed - yargs 解析結果
 * @param result - 偵測結果
 * @param resolveOption - 方案解析器：回傳 null 代表無可用方案
 * @param forward - 指令轉發器：回傳子行程結束碼
 */
async function forwardFindPySubcommand<T>(
	cwd: string,
	parsed: IFindPyParsedYargs,
	result: IFindPyResult,
	resolveOption: (parsed: IFindPyParsedYargs, result: IFindPyResult) => Promise<T | null>,
	forward: (cwd: string, option: T, args: readonly string[], parsed: IFindPyParsedYargs) => Promise<number>,
): Promise<void>
{
	const option = await resolveOption(parsed, result)

	/** 無可用方案時以 exit 1 結束 */
	if (!option)
	{
		process.exit(1)
	}

	/** 未使用 `--` 時以位置令牌接手，兩者一併轉發 */
	const args = [
		...parsed._.slice(1).map(String),
		...getFindPyForwardedArgs(parsed),
	]

	process.exit(await forward(cwd, option, args, parsed))
}

async function main(): Promise<void>
{
	const parsed = parseCliArgs(process.argv.slice(2))
	const cwd = await resolveFindPyCwd(parsed)

	const result = await detectFindPy({
		cwd,
		allowSystem: parsed['allow-system'] === true,
		allowExec: parsed['allow-exec'] !== false,
		ignoreEnv: parsed['ignore-env'] === true,
		disableInspect: parsed['disable-inspect'] === true,
	})

	const cmd = parsed._[0] as EnumFindPySchemeName | undefined

	/** pip 子指令：轉發參數予偵測到的 pip 方案，不輸出偵測報告 */
	if (cmd === EnumFindPySchemeName.Pip)
	{
		await forwardFindPySubcommand(cwd, parsed, result, resolveFindPyPipOption, forwardFindPyPip)
		return
	}
	/** run 子指令：轉發參數予偵測到的 uv / python 執行，不輸出偵測報告 */
	else if (cmd === EnumFindPySchemeName.Run)
	{
		await forwardFindPySubcommand(cwd, parsed, result, resolveFindPyRunOption, forwardFindPyRun)
		return
	}

	/** 未指定 verbose 時不報告未命中的探測，避免輸出被 miss 項目淹沒 */
	const output: IFindPyResult = parsed.verbose
		? result
		: {
			...result,
			probed: result.probed.filter(probe => probe.found),
		}

	/** JSON 模式僅輸出結果本體，其餘資訊皆不混入標準輸出以免破壞解析 */
	if (parsed.json)
	{
		console.log(JSON.stringify(output, undefined, 2))
		return
	}

	printFindPyResult(cwd, output)
}

void main()
