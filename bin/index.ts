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
} from '../lib/cli/yargs-setting'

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
		const option = await resolveFindPyPipOption(parsed, result)

		if (!option)
		{
			process.exit(1)
		}

		/** 未使用 `--` 時以位置令牌接手，兩者一併轉發 */
		const forwarded = [
			...parsed._.slice(1).map(String),
			...getFindPyForwardedArgs(parsed),
		]

		process.exit(await forwardFindPyPip(cwd, option, forwarded, parsed))
	}

	/** run 子指令：轉發參數予偵測到的 uv / python 執行，不輸出偵測報告 */
	if (cmd === EnumFindPySchemeName.Run)
	{
		const option = await resolveFindPyRunOption(parsed, result)

		if (!option)
		{
			process.exit(1)
		}

		/** 未使用 `--` 時以位置令牌接手，兩者一併轉發 */
		const argv = [
			...parsed._.slice(1).map(String),
			...getFindPyForwardedArgs(parsed),
		]

		process.exit(await forwardFindPyRun(cwd, option, argv, parsed))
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
