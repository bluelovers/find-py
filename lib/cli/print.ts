import { IFindPyResult } from '../types'
import { formatFindPyPip } from '../format'

/** 鍵值列的對齊寬度 (Key Column Width)：涵蓋最長鍵 implementation */
const FIND_PY_ROW_KEY_WIDTH = 14

/**
 * 記憶體的可讀格式 (Readable Memory)：以一般認知的 GB 呈現，
 * 精確位元組僅保留於 JSON 輸出
 *
 * @param bytes - 記憶體位元組數
 * @returns GB 字串
 */
function formatFindPyMemory(bytes: number): string
{
	return `${(bytes / 1024 ** 3).toFixed(1)} GB`
}

/**
 * 印出對齊的鍵值列 (Print Row)：鍵固定寬度、值原樣輸出，
 * 保留 null / false / 0 的字面語意供 agent 解析
 *
 * @param key - 鍵名
 * @param value - 值；null 與 undefined 顯示為 null
 */
function printFindPyRow(key: string, value: unknown): void
{
	const text = value === null || value === undefined ? 'null' : String(value)

	console.log(`  ${key.padEnd(FIND_PY_ROW_KEY_WIDTH)} ${text}`)
}

/**
 * 人類可讀的結構化輸出 (Structured Human-readable Output)：
 * 以固定區段與對齊鍵值列呈現，無 ANSI 裝飾，人可讀、agent 亦可逐列解析
 *
 * @param cwd - 生效的搜尋起始目錄
 * @param result - 偵測結果（可能已依 verbose 過濾探測列表）
 */
export function printFindPyResult(cwd: string, result: IFindPyResult): void
{
	console.log(`cwd: ${cwd}`)

	console.log('')
	console.log('system:')
	printFindPyRow('platform', result.system.platform)
	printFindPyRow('arch', result.system.arch)
	printFindPyRow('release', result.system.release)
	printFindPyRow('cpus', result.system.cpus)
	printFindPyRow('totalMemory', formatFindPyMemory(result.system.totalMemory))
	printFindPyRow('freeMemory', formatFindPyMemory(result.system.freeMemory))

	console.log('')
	console.log('python:')
	const python = result.python
	printFindPyRow('path', python?.path ?? null)
	printFindPyRow('source', python?.source ?? null)
	printFindPyRow('dir', python?.dir ?? null)
	printFindPyRow('root', python?.root ?? null)
	printFindPyRow('venv', python?.venv ?? false)
	printFindPyRow('outsideCwd', python?.outsideCwd ?? false)

	const inspect = python?.inspect
	printFindPyRow('usable', inspect ? inspect.usable : null)
	printFindPyRow('version', inspect?.version ?? null)
	printFindPyRow('implementation', inspect?.implementation ?? null)
	printFindPyRow('bits', inspect?.bits ?? null)

	console.log('')
	console.log('uv:')
	const uv = result.uv
	printFindPyRow('path', uv?.path ?? null)
	printFindPyRow('source', uv?.source ?? null)
	printFindPyRow('outsideCwd', uv?.outsideCwd ?? false)
	printFindPyRow('version', uv?.version ?? null)

	console.log('')
	console.log('best:')
	printFindPyRow('path', result.best?.path ?? null)
	printFindPyRow('source', result.best?.source ?? null)
	printFindPyRow('uv', result.best?.uv ?? false)

	console.log('')
	console.log('pip:')
	printFindPyRow('command', formatFindPyPip(result.pip))
	printFindPyRow('executable', result.pip?.executable ?? null)
	printFindPyRow('args', result.pip?.args.join(' ') ?? null)

	console.log('')
	console.log('env:')
	const envEntries = Object.entries(result.env).filter(([, value]) => value !== undefined)

	if (envEntries.length === 0)
	{
		console.log('  (none)')
	}
	else
	{
		for (const [key, value] of envEntries)
		{
			printFindPyRow(key, value)
		}
	}

	/** 落點警告僅於存在時印出，維持無異常時的輸出精簡 */
	if (result.warnings.length > 0)
	{
		console.log('')
		console.log('warnings:')

		for (const warning of result.warnings)
		{
			console.log(`  ${warning}`)
		}
	}

	/** 未找到結論僅於 python 落空時印出，避免找到時的雜訊 */
	if (result.miss)
	{
		console.log('')
		console.log('miss:')
		printFindPyRow('missed', result.miss.missed.join(', ') || 'none')

		for (const skip of result.miss.notRun)
		{
			printFindPyRow(`notRun.${skip.source}`, skip.reason)
		}
	}

	const foundCount = result.probed.filter(probe => probe.found).length

	console.log('')
	console.log(`probed (${foundCount}/${result.probed.length} found):`)
	for (const probe of result.probed)
	{
		const mark = probe.found ? 'HIT ' : 'miss'
		console.log(`  ${mark}  ${probe.source.padEnd(FIND_PY_ROW_KEY_WIDTH)} ${probe.path}`)
	}
}
