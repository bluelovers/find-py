import {
	dirname,
} from 'upath2'

import {
	FIND_PY_ENV_ROOTED_KEYS,
	FIND_PY_EXEC_COMMAND,
	isFindPyInCwdChain,
} from './candidates'
import {
	buildFindPyMissReport,
	inspectFindPyPython,
	inspectFindPyUv,
} from './detect-inspect'
import {
	buildFindPyEnvWarnings,
	detectFindPyPythonViaEnv,
	snapshotFindPyEnv,
} from './detect-env'
import {
	detectFindPyPythonViaCommon,
	detectFindPyPythonViaPath,
	detectFindPyPythonViaSearch,
	detectFindPyUvViaCommon,
	detectFindPyUvViaPath,
} from './detect-fs'
import {
	detectFindPyPythonViaSystem,
} from './detect-system'
import {
	createFindPyProbeRecorder,
	type IFindPyProbeRecorder,
} from './probe'
import {
	getDefaultFindPyDeps,
} from './runtime'
import {
	snapshotFindPySystem,
} from './system-info'
import {
	EnumFindPyPipKind,
	EnumFindPySource,
	type IFindPyBestMatch,
	type IFindPyDeps,
	type IFindPyMatch,
	type IFindPyOptions,
	type IFindPyPipMatch,
	type IFindPyResult,
} from './types'

/** 將選項與執行環境預設值合併為依賴；僅覆寫明確給定的欄位 */
function resolveFindPyDeps(options: IFindPyOptions): IFindPyDeps
{
	const defaults = getDefaultFindPyDeps()

	return {
		env: options.env ?? defaults.env,
		platform: options.platform ?? defaults.platform,
		cwd: options.cwd ?? defaults.cwd,
		homedir: options.homedir ?? defaults.homedir,
		exists: options.exists ?? defaults.exists,
		search: options.search ?? defaults.search,
		execPython: options.execPython ?? defaults.execPython,
		execCommand: options.execCommand ?? defaults.execCommand,
	}
}

/** 最後手段策略：唯有全部候選落空才執行 python，並記錄該次嘗試 */
function detectFindPyPythonViaExec(
	deps: IFindPyDeps,
	recorder: IFindPyProbeRecorder,
): IFindPyMatch | null
{
	const resolved = deps.execPython()
	const probedPath = resolved ?? FIND_PY_EXEC_COMMAND

	if (!recorder.record(probedPath, EnumFindPySource.Exec, resolved !== null))
	{
		return null
	}

	/** 由啟動指令解析出的路徑不帶 venv 語意，venv 類僅由路徑結構或環境變數標註 */
	return {
		path: probedPath,
		source: EnumFindPySource.Exec,
		dir: resolved ? dirname(resolved) : null,
		root: null,
		venv: false,
		outsideCwd: !isFindPyInCwdChain(probedPath, deps.cwd, deps.platform),
	}
}

/** 最佳結果的候選：python 命中或 uv 命中 */
interface IFindPyBestCandidate {
	/** 命中的結果 */
	match: IFindPyMatch
	/** 是否為 uv 執行檔 */
	uv: boolean
}

/**
 * 選出最佳 pip 指令 (Select Best Pip)：發現環境為 venv 且 uv 存在時以 uv pip 代管，
 * 其餘（含非 venv 與 uv 缺落）回退傳統的 python -m pip。
 *
 * @param python - python 偵測命中，落空為 null
 * @param uv - uv 偵測命中，落空為 null
 * @returns 依發現環境選出的 pip 指令，無 python 時為 null
 */
function selectFindPyPip(
	python: IFindPyMatch | null,
	uv: IFindPyMatch | null,
): IFindPyPipMatch | null
{
	if (!python)
	{
		return null
	}

	if (python.venv && uv)
	{
		return {
			kind: EnumFindPyPipKind.Uv,
			executable: uv.path,
			args: ['pip'],
		}
	}

	return {
		kind: EnumFindPyPipKind.Module,
		executable: python.path,
		args: ['-m', 'pip'],
	}
}

/**
 * 選出最佳結果 (Select Best Match)：候選依優先序排列——
 * 預設環境變數為首選，啟用 ignore-env 時向上搜尋優先、環境變數退居其後；
 * 其後依序為 uv、PATH、頂層安裝目錄、常見位置與最後手段執行。
 *
 * @param python - python 偵測命中，落空為 null
 * @param uv - uv 偵測命中，落空為 null
 * @param ignoreEnv - 是否忽略環境變數的首選地位
 * @returns 依優先序選出的最佳結果，兩者皆落空為 null
 */
function selectFindPyBest(
	python: IFindPyMatch | null,
	uv: IFindPyMatch | null,
	ignoreEnv: boolean,
): IFindPyBestMatch | null
{
	/** python 鏈短路執行，同一來源至多一筆命中 */
	function fromPython(source: EnumFindPySource): IFindPyBestCandidate | null
	{
		return python?.source === source
			? {
				match: python,
				uv: false,
			}
			: null
	}

	const uvCandidate: IFindPyBestCandidate | null = uv
		? {
			match: uv,
			uv: true,
		}
		: null

	const ordered: (IFindPyBestCandidate | null)[] = ignoreEnv
		? [
			fromPython(EnumFindPySource.Search),
			fromPython(EnumFindPySource.Env),
			uvCandidate,
			fromPython(EnumFindPySource.Path),
			fromPython(EnumFindPySource.System),
			fromPython(EnumFindPySource.Common),
			fromPython(EnumFindPySource.Exec),
		]
		: [
			fromPython(EnumFindPySource.Env),
			fromPython(EnumFindPySource.Search),
			uvCandidate,
			fromPython(EnumFindPySource.Path),
			fromPython(EnumFindPySource.System),
			fromPython(EnumFindPySource.Common),
			fromPython(EnumFindPySource.Exec),
		]

	const best = ordered.find(candidate => candidate !== null)

	return best
		? {
			path: best.match.path,
			source: best.match.source,
			uv: best.uv,
		}
		: null
}

/** python 偵測鏈的結果：命中與否，以及向上搜尋確立的專案根目錄 */
interface IFindPyChainOutcome {
	/** python 命中；全部落空為 null */
	match: IFindPyMatch | null
	/** 向上搜尋命中的專案根目錄；未命中或未執行為 null */
	searchRoot: string | null
}

/**
 * python 偵測鏈：環境變數 → 向上搜尋 → PATH → 頂層安裝目錄 → 常見位置 → 最後手段執行。
 * 前段代表刻意設定，後段代表推測，故順序不可顛倒；
 * 啟用 ignore-env 時向上搜尋升為首選，環境變數退居其後。
 * 環境變數命中且設定專案環境目錄時補跑向上搜尋，以取得專案根供落點校驗。
 *
 * @param deps - 注入的環境依賴
 * @param recorder - 探測記錄器
 * @param allowExec - 是否允許最後手段執行 python
 * @param allowSystem - 是否允許偵測系統路徑
 * @param ignoreEnv - 是否忽略環境變數的首選地位
 * @returns 首個命中與專案根目錄，全部落空則 match 為 null
 */
async function runFindPyPythonChain(
	deps: IFindPyDeps,
	recorder: IFindPyProbeRecorder,
	allowExec: boolean,
	allowSystem: boolean,
	ignoreEnv: boolean,
): Promise<IFindPyChainOutcome>
{
	/** 未忽略環境變數時其為首選：代表刻意設定，優先於任何推測 */
	if (!ignoreEnv)
	{
		const envMatch = detectFindPyPythonViaEnv(deps, recorder)
		if (envMatch)
		{
			/** 專案環境目錄需要專案根做落點校驗；其餘環境變數不涉及故不補跑搜尋 */
			const needsRoot = FIND_PY_ENV_ROOTED_KEYS.some(key => deps.env[key])
			const searchOutcome = needsRoot
				? await detectFindPyPythonViaSearch(deps, recorder)
				: null

			return {
				match: envMatch,
				searchRoot: searchOutcome?.match?.root ?? null,
			}
		}
	}

	const searchOutcome = await detectFindPyPythonViaSearch(deps, recorder)
	const searchRoot = searchOutcome.match?.root ?? null

	if (searchOutcome.match)
	{
		return {
			match: searchOutcome.match,
			searchRoot,
		}
	}

	/** 忽略環境變數時其排在向上搜尋之後，仍會被探測 */
	if (ignoreEnv)
	{
		const envMatch = detectFindPyPythonViaEnv(deps, recorder)
		if (envMatch)
		{
			return {
				match: envMatch,
				searchRoot,
			}
		}
	}

	const match = detectFindPyPythonViaPath(deps, recorder)
		?? await detectFindPyPythonViaSystem(deps, recorder, searchOutcome.reachedRoot, allowSystem)
		?? detectFindPyPythonViaCommon(deps, recorder)

	if (match || !allowExec)
	{
		return {
			match,
			searchRoot,
		}
	}

	return {
		match: detectFindPyPythonViaExec(deps, recorder),
		searchRoot,
	}
}

/** uv 偵測鏈：PATH → 常見位置；uv 本體無標準環境變數指向，故不設環境策略 */
function runFindPyUvChain(
	deps: IFindPyDeps,
	recorder: IFindPyProbeRecorder,
): IFindPyMatch | null
{
	return detectFindPyUvViaPath(deps, recorder)
		?? detectFindPyUvViaCommon(deps, recorder)
}

/**
 * 跨環境偵測 python 與 uv，回傳完整結果。
 *
 * @param options - 偵測選項；未給定者沿用執行環境預設值
 * @returns uv、環境變數快照、最佳結果、pip 指令、執行探測、未找到結論、最初發現的 python 路徑與完整探測列表
 */
export async function detectFindPy(options: IFindPyOptions = {}): Promise<IFindPyResult>
{
	const deps = resolveFindPyDeps(options)
	const recorder = createFindPyProbeRecorder(deps.exists)
	const env = snapshotFindPyEnv(deps.env)
	const ignoreEnv = options.ignoreEnv === true

	const chain = await runFindPyPythonChain(deps, recorder, options.allowExec !== false, options.allowSystem === true, ignoreEnv)
	const python = chain.match
	const uv = runFindPyUvChain(deps, recorder)

	/** 專案環境目錄落在專案根之外即回報警告，供環境變數過期的判讀 */
	const warnings = buildFindPyEnvWarnings(env, chain.searchRoot, deps.cwd, deps.platform)

	/** 執行探測預設啟用：未以 disableInspect 停用時執行並報告版本、可用性與架構 */
	const disableInspect = options.disableInspect === true
	const pythonInspect = disableInspect ? null : inspectFindPyPython(deps, python)
	const uvVersion = disableInspect ? null : inspectFindPyUv(deps, uv)

	return {
		python: python
			? {
				path: python.path,
				source: python.source,
				dir: python.dir,
				root: python.root,
				venv: python.venv,
				outsideCwd: python.outsideCwd,
				inspect: pythonInspect,
			}
			: null,
		uv: uv
			? {
				path: uv.path,
				source: uv.source,
				outsideCwd: uv.outsideCwd,
				version: uvVersion,
			}
			: null,
		env,
		warnings,
		system: snapshotFindPySystem(),
		best: selectFindPyBest(python, uv, ignoreEnv),
		pip: selectFindPyPip(python, uv),
		miss: python ? null : buildFindPyMissReport(recorder.probed),
		probed: recorder.probed,
	}
}

/**
 * 僅偵測 python。
 *
 * @param options - 偵測選項；未給定者沿用執行環境預設值
 * @returns 首個命中，全部落空則回傳 null
 */
export async function detectFindPyPython(options: IFindPyOptions = {}): Promise<IFindPyMatch | null>
{
	const deps = resolveFindPyDeps(options)
	const recorder = createFindPyProbeRecorder(deps.exists)

	const chain = await runFindPyPythonChain(deps, recorder, options.allowExec !== false, options.allowSystem === true, options.ignoreEnv === true)

	return chain.match
}

/**
 * 僅偵測 uv。
 *
 * @param options - 偵測選項；未給定者沿用執行環境預設值
 * @returns 首個命中，全部落空則回傳 null
 */
export async function detectFindPyUv(options: IFindPyOptions = {}): Promise<IFindPyMatch | null>
{
	const deps = resolveFindPyDeps(options)
	const recorder = createFindPyProbeRecorder(deps.exists)

	return runFindPyUvChain(deps, recorder)
}
