#!/usr/bin/env node
import process from 'node:process'

import { IFindPyResult } from '../lib/types'
import { detectFindPy } from '../lib/detect'
import {
	printFindPyResult,
} from '../lib/cli/print'
import {
	resolveFindPyCwd,
} from '../lib/cli/tty-interactive'
import {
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
