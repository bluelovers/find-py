/// <reference types="node" />
import {
	test,
	type TestContext,
} from 'node:test'

import {
	createSnapshotStringify,
	type ISerializeHookFn,
} from '@lazy-assert/node-snapshot-serializers'

import {
	getFindPyForwardedArgs,
	parseCliArgs,
} from '../lib/cli/yargs-setting'

/** 快照標準化 (Snapshot Normalize)：`$0` 為 yargs 自帶的執行檔路徑，屬環境相依，統一以佔位符取代 */
const normalizeFindPyBinPathHook: ISerializeHookFn = (value) =>
{
	if (!value || typeof value !== 'object' || !('$0' in value))
	{
		return undefined
	}

	const record = value as Record<string, unknown>

	return {
		newValue: {
			...record,
			['$0']: '<bin>',
		},
	}
}

/** 快照選項：以標準化 JSON 序列化解析結果，循環參照標記為 `[Circular]` */
const SNAPSHOT_OPTIONS = createSnapshotStringify({
	hooks: [
		normalizeFindPyBinPathHook,
	],
})

/**
 * 分析並提取 CLI 參數 (Parse And Extract Case)：
 * 以給定參數解析並提取 `--` 區段，回傳斷言與快照共用的結果
 *
 * @param args - CLI 參數序列
 * @returns 解析結果、提取結果與對應快照內容
 */
function findPyCliArgsCase(args: readonly string[])
{
	const parsed = parseCliArgs(args)
	const forwarded = getFindPyForwardedArgs(parsed)

	return {
		parsed,
		forwarded,
		snapshot: {
			args,
			parsed,
			forwarded,
		},
	}
}

test('without `--`: unknown tokens stay in `_` and extraction is empty', (t: TestContext) =>
{
	const { parsed, forwarded, snapshot } = findPyCliArgsCase([
		'--cwd', 'D:\\project',
		'run', '--with', 'requests', 'scanner.py', './models',
	])

	/** 未知旗標與其後令牌依序保留於 `_`，交由子指令自行接手 */
	t.assert.partialDeepStrictEqual(parsed, {
		_: ['run', '--with', 'requests', 'scanner.py', './models'],
		cwd: 'D:\\project',
	})

	/** 未使用 `--` 時提取結果必須為空 */
	t.assert.deepStrictEqual(forwarded, [])

	t.assert.snapshot(snapshot, SNAPSHOT_OPTIONS)
})

test('with `--`: the segment is extracted and `_` stops at the marker', (t: TestContext) =>
{
	const { parsed, forwarded, snapshot } = findPyCliArgsCase([
		'--json', 'pip', '--', 'install', '-r', 'requirements.txt',
	])

	/** `--` 之前只留 CLI 選項與子指令令牌 */
	t.assert.partialDeepStrictEqual(parsed, {
		_: ['pip'],
		json: true,
	})

	/** `--` 之後的參數原樣提取，不經 yargs 解析 */
	t.assert.deepStrictEqual(forwarded, ['install', '-r', 'requirements.txt'])

	t.assert.snapshot(snapshot, SNAPSHOT_OPTIONS)
})

test('known flags parse while `--` keeps command arguments isolated', (t: TestContext) =>
{
	const { parsed, forwarded, snapshot } = findPyCliArgsCase([
		'--yes', '--dry-run', '--no-allow-exec',
		'run', '--', '--version',
	])

	t.assert.partialDeepStrictEqual(parsed, {
		_: ['run'],
		yes: true,
		'dry-run': true,
		'allow-exec': false,
	})

	t.assert.deepStrictEqual(forwarded, ['--version'])

	t.assert.snapshot(snapshot, SNAPSHOT_OPTIONS)
})

test('bare `--` yields an empty extraction', (t: TestContext) =>
{
	const { parsed, forwarded, snapshot } = findPyCliArgsCase(['run', '--'])

	t.assert.partialDeepStrictEqual(parsed, {
		_: ['run'],
	})

	t.assert.deepStrictEqual(forwarded, [])

	t.assert.snapshot(snapshot, SNAPSHOT_OPTIONS)
})

test('args before/after the cmd and before/after `--` each reach the right place', (t: TestContext) =>
{
	const { parsed, forwarded, snapshot } = findPyCliArgsCase([
		'--cwd', 'D:\\project',
		'--verbose',
		'pip',
		'--json',
		'--',
		'install', '-r', 'requirements.txt',
	])

	/** cmd 前的 CLI 參數正常解析，cmd 本身留在 `_` 首位 */
	t.assert.partialDeepStrictEqual(parsed, {
		_: ['pip'],
		cwd: 'D:\\project',
		verbose: true,
		json: true,
	})

	/** `--` 之後的參數原樣提取 */
	t.assert.deepStrictEqual(forwarded, ['install', '-r', 'requirements.txt'])

	t.assert.snapshot(snapshot, SNAPSHOT_OPTIONS)
})

test('cli option names after `--` are forwarded untouched', (t: TestContext) =>
{
	const { parsed, forwarded, snapshot } = findPyCliArgsCase([
		'run',
		'--',
		'--json', '--yes', '--cwd', 'D:\\project',
	])

	/** 同名參數不得被 CLI 解析，全部留在 `--` 區段 */
	t.assert.partialDeepStrictEqual(parsed, {
		_: ['run'],
	})

	t.assert.deepStrictEqual(forwarded, ['--json', '--yes', '--cwd', 'D:\\project'])

	t.assert.snapshot(snapshot, SNAPSHOT_OPTIONS)
})
