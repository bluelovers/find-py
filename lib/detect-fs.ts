/// <reference types="node" />

import {
	dirname,
	join,
	normalize,
} from 'upath2'

import {
	buildFindPyBinCandidates,
	FIND_PY_SEARCH_PATTERNS,
	getFindPyCommonPythonPaths,
	getFindPyCommonUvDirs,
	getFindPyPathBinNames,
	getFindPyPathDelimiter,
	getFindPyUvBinNames,
	isFindPyInCwdChain,
	isFindPyRootHistory,
	isFindPyVenvPath,
} from './candidates'
import {
	probeFindPyFirstPath,
	type IFindPyProbeRecorder,
} from './probe'
import {
	EnumFindPySource,
	type IFindPyDeps,
	type IFindPyMatch,
} from './types'

/** 向上搜尋的結果：命中與否，以及走訪是否抵達磁區根目錄（供頂層安裝目錄偵測 gating） */
export interface IFindPySearchOutcome {
	/** 命中的結果；未命中或搜尋不可用為 null */
	match: IFindPyMatch | null
	/** 向上走訪是否抵達磁區根目錄 */
	reachedRoot: boolean
}

/**
 * 由固定相對樣式 (Fixed Relative Patterns) 向上搜尋 python：
 * 起始目錄先查，再逐層走向檔案系統根目錄，深度有界且不展開 `**`。
 *
 * @param deps - 注入的環境依賴
 * @param recorder - 探測記錄器
 * @returns 命中結果與是否抵達磁區根目錄
 */
export async function detectFindPyPythonViaSearch(
	deps: IFindPyDeps,
	recorder: IFindPyProbeRecorder,
): Promise<IFindPySearchOutcome>
{
	const result = await deps.search(FIND_PY_SEARCH_PATTERNS, deps.cwd)

	/** 搜尋在邊界被轉為 null（例如套件拋出例外）時不記錄，交由後續策略接手 */
	if (!result)
	{
		return {
			match: null,
			reachedRoot: false,
		}
	}

	const {
		cwd: hitCwd,
		history,
		value,
	} = result

	const reachedRoot = isFindPyRootHistory(history, deps.cwd, deps.platform)

	/** 未命中的走訪目錄：搜尋已確認該層樣式皆未命中，記錄為不存在 */
	for (const dir of history)
	{
		if (dir === hitCwd)
		{
			continue
		}

		for (const pattern of FIND_PY_SEARCH_PATTERNS)
		{
			recorder.record(join(dir, pattern), EnumFindPySource.Search, false)
		}
	}

	/** 整條向上路徑皆未命中 */
	if (value.length === 0)
	{
		return {
			match: null,
			reachedRoot,
		}
	}

	/** 命中層僅記錄搜尋回報的樣式；其餘樣式是否被檢查屬不確定資訊，不作斷言 */
	for (const pattern of value)
	{
		recorder.record(join(hitCwd, pattern), EnumFindPySource.Search, true)
	}

	/** 依候選表的優先序挑選命中樣式，使同層多命中時的取捨與搜尋條件一致 */
	for (const pattern of FIND_PY_SEARCH_PATTERNS)
	{
		if (value.includes(pattern))
		{
			const hitPath = join(hitCwd, pattern)

			return {
				match: {
					path: hitPath,
					source: EnumFindPySource.Search,
					dir: dirname(hitPath),
					/** 向上搜尋的命中層即為發現根目錄（如 sd-forge 專案根）；以 upath2 正規化為正斜線 */
					root: normalize(hitCwd),
					venv: pattern.startsWith('venv/') || pattern.startsWith('.venv/'),
					/** 命中層為 cwd 祖先，必然屬於該鏈 */
					outsideCwd: false,
				},
				reachedRoot,
			}
		}
	}

	return {
		match: null,
		reachedRoot,
	}
}

/** 由 PATH 環境變數的目錄清單偵測 python：只檢查目錄本身，不向上推測 */
export function detectFindPyPythonViaPath(
	deps: IFindPyDeps,
	recorder: IFindPyProbeRecorder,
): IFindPyMatch | null
{
	const paths = buildFindPyBinCandidates(getFindPyPathDirs(deps), getFindPyPathBinNames(deps.platform))

	return buildFindPyFsMatch(deps, recorder, paths, EnumFindPySource.Path)
}

/** 由 PATH 環境變數的目錄清單偵測 uv，機制與 python 掃描共用 */
export function detectFindPyUvViaPath(
	deps: IFindPyDeps,
	recorder: IFindPyProbeRecorder,
): IFindPyMatch | null
{
	const paths = buildFindPyBinCandidates(getFindPyPathDirs(deps), getFindPyUvBinNames(deps.platform))

	return buildFindPyFsMatch(deps, recorder, paths, EnumFindPySource.Path)
}

/** 由常見安裝位置 (Common Install Locations) 偵測 python，涵蓋未加入 PATH 的安裝 */
export function detectFindPyPythonViaCommon(
	deps: IFindPyDeps,
	recorder: IFindPyProbeRecorder,
): IFindPyMatch | null
{
	const paths = getFindPyCommonPythonPaths({
		platform: deps.platform,
		homedir: deps.homedir,
		env: deps.env,
	})

	return buildFindPyFsMatch(deps, recorder, paths, EnumFindPySource.Common)
}

/** 由常見安裝位置偵測 uv：官方安裝器與 cargo 的使用者級目錄 */
export function detectFindPyUvViaCommon(
	deps: IFindPyDeps,
	recorder: IFindPyProbeRecorder,
): IFindPyMatch | null
{
	const paths = buildFindPyBinCandidates(getFindPyCommonUvDirs(deps.homedir), getFindPyUvBinNames(deps.platform))

	return buildFindPyFsMatch(deps, recorder, paths, EnumFindPySource.Common)
}

/** 以存在性探測建立結果：可執行檔目錄取其所在目錄，venv 類依路徑結構標註 */
function buildFindPyFsMatch(
	deps: IFindPyDeps,
	recorder: IFindPyProbeRecorder,
	paths: readonly string[],
	source: EnumFindPySource,
): IFindPyMatch | null
{
	const matchPath = probeFindPyFirstPath(recorder, paths, source)

	if (!matchPath)
	{
		return null
	}

	return {
		path: matchPath,
		source,
		dir: dirname(matchPath),
		root: null,
		venv: isFindPyVenvPath(matchPath),
		outsideCwd: !isFindPyInCwdChain(matchPath, deps.cwd, deps.platform),
	}
}

/** 依注入平台拆解 PATH 環境變數為目錄清單，python 與 uv 掃描共用 */
function getFindPyPathDirs(deps: IFindPyDeps): string[]
{
	return (deps.env.PATH ?? '').split(getFindPyPathDelimiter(deps.platform))
}
