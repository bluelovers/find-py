/// <reference types="node" />

import {
	spawnSync,
} from 'node:child_process'
import {
	existsSync,
} from 'node:fs'
import {
	homedir,
} from 'node:os'

import Bluebird from 'bluebird'
import { globSearch, IReturnValue } from 'glob-search'

import {
	FIND_PY_EXEC_COMMAND,
} from './candidates'
import type {
	IFindPyDeps,
	IFindPySearchResult,
} from './types'

/**
 * 向上搜尋的 I/O 邊界：空結果與套件例外一律轉為 null，
 * 使偵測鏈在未知環境下仍能繼續，而非於此處中斷。
 */
async function searchFindPyPatterns(patterns: readonly string[], cwd: string): Promise<IFindPySearchResult | null>
{
	try
	{
		const ret = await (globSearch([
			...patterns,
		], {
			cwd,
			stopPath: false,
			disableThrowWhenEmpty: true,
		}) as Bluebird<IReturnValue<string>>)

		return {
			value: ret.value ?? [],
			cwd: ret.cwd ?? cwd,
			history: ret.history ?? [],
		}
	}
	catch
	{
		return null
	}
}

/**
 * 執行指定可執行檔並回傳標準輸出 (Exec Command)。
 * 以 utf-8 輸出並強制 PYTHONIOENCODING，避免 CJK 路徑經主控台代碼頁轉換後失真。
 */
function execFindPyCommand(file: string, args: readonly string[]): string | null
{
	const run = spawnSync(file, [
		...args,
	], {
		encoding: 'utf8',
		timeout: 5000,
		windowsHide: true,
		env: {
			...process.env,
			PYTHONIOENCODING: 'utf-8',
		},
	})

	/** 結束碼非 0（含命令無法啟動）即判定不可用 */
	if (run.status !== 0)
	{
		return null
	}

	const stdout = typeof run.stdout === 'string' ? run.stdout.trim() : ''

	return stdout || null
}

/**
 * 最後手段 (Last Resort)：執行 python 解析自身路徑。
 */
function execFindPyPython(): string | null
{
	return execFindPyCommand(FIND_PY_EXEC_COMMAND, [
		'-c',
		'import sys; print(sys.executable)',
	])
}

/** 以執行環境建立預設依賴；策略端只透過合約接觸 process 與 node I/O */
export function getDefaultFindPyDeps(): IFindPyDeps
{
	return {
		env: process.env,
		platform: process.platform,
		cwd: process.cwd(),
		homedir: homedir(),
		exists: existsSync,
		search: searchFindPyPatterns,
		execPython: execFindPyPython,
		execCommand: execFindPyCommand,
	}
}
