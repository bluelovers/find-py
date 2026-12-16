/// <reference types="node" />

import {
	basename,
	dirname,
	isAbsolute,
	join,
	normalize,
	parse,
} from 'upath2'

import pathInsideDirectory from 'path-in-dir'

import {
	EnumFindPyEnvLayout,
} from './types'

/** PATH 分隔符：Windows 使用分號 */
const FIND_PY_PATH_DELIMITER_WIN32 = ';'

/** PATH 分隔符：POSIX 使用冒號 */
const FIND_PY_PATH_DELIMITER_POSIX = ':'

/**
 * 向上搜尋的固定相對樣式 (Fixed Relative Patterns)，依優先順序排列。
 * 只列單層明確路徑，不使用 `**` 等向下的深度展開。
 */
export const FIND_PY_SEARCH_PATTERNS: readonly string[] = [
	'python_embeded/python.exe',
	'python_embedded/python.exe',
	'.venv/Scripts/python.exe',
	'.venv/bin/python',
	'venv/Scripts/python.exe',
	'venv/bin/python',
]

/** 環境變數 (Environment Variable) 偵測規則：鍵名依優先順序，附對應的路徑布局 (Layout) */
export interface IFindPyEnvRule {
	/** 可用的環境變數鍵，依優先順序 */
	keys: readonly string[]
	/** 該組環境變數值應套用的路徑布局 */
	layout: EnumFindPyEnvLayout
}

/**
 * 相對於專案根目錄語意的環境變數 (Rooted Env Keys)：
 * 其值代表專案環境目錄（venv），預期位於向上搜尋的專案根之下
 */
export const FIND_PY_ENV_ROOTED_KEYS: readonly string[] = [
	'VIRTUAL_ENV',
	'UV_PROJECT_ENVIRONMENT',
]

/**
 * 環境變數偵測規則表：先命中的規則優先。
 * 明確指定 (WEBUI_PYTHON 等) > 已啟用的 venv > conda > prefix > pyenv。
 */
export const FIND_PY_ENV_RULES: readonly IFindPyEnvRule[] = [
	{
		keys: ['WEBUI_PYTHON', 'PYTHON', 'UV_PYTHON'],
		layout: EnumFindPyEnvLayout.File,
	},
	{
		keys: FIND_PY_ENV_ROOTED_KEYS,
		layout: EnumFindPyEnvLayout.EnvDir,
	},
	{
		keys: ['CONDA_PYTHON_EXE'],
		layout: EnumFindPyEnvLayout.File,
	},
	{
		keys: ['CONDA_PREFIX'],
		layout: EnumFindPyEnvLayout.EnvDir,
	},
	{
		keys: ['PYTHONHOME'],
		layout: EnumFindPyEnvLayout.EnvDir,
	},
	{
		keys: ['PYENV_ROOT'],
		layout: EnumFindPyEnvLayout.Shim,
	},
]

/**
 * 結果快照 (Snapshot) 的環境變數鍵：僅涵蓋與 python 相關者，
 * 偵測規則鍵自動涵蓋，其餘為 python 模組路徑與 uv 的 python 安裝目錄。
 */
export const FIND_PY_ENV_KEYS: readonly string[] = [
	'PYTHONPATH',
	'UV_PYTHON_INSTALL_DIR',
	...FIND_PY_ENV_RULES.flatMap(rule => rule.keys),
]

/** 最後手段執行的命令名 (Command Name)：所有候選落空時才嘗試 */
export const FIND_PY_EXEC_COMMAND = 'python'

/**
 * 解析環境變數路徑 (Resolve Env Path)：絕對路徑原樣保留，
 * 相對路徑（如 UV_PROJECT_ENVIRONMENT 的專案相對值）以起始目錄為基準解析
 *
 * @param path - 環境變數值的路徑
 * @param cwd - 偵測起始目錄
 * @returns 可供探測的路徑
 */
export function resolveFindPyEnvPath(path: string, cwd: string): string
{
	return isAbsolute(path) ? normalize(path) : join(cwd, path)
}

/** 常見的 conda 安裝目錄名稱 (Conda Directory Names) */
const FIND_PY_COMMON_CONDA_NAMES: readonly string[] = [
	'miniconda3',
	'anaconda3',
	'miniforge3',
]

/** 環境變數布局對應的候選路徑；同一布局只在此定義一次 (Single Source of Truth) */
export function getFindPyEnvLayoutPaths(layout: EnumFindPyEnvLayout, value: string): string[]
{
	switch (layout)
	{
		case EnumFindPyEnvLayout.File:
			return [value]
		case EnumFindPyEnvLayout.EnvDir:
			return [
				join(value, 'Scripts', 'python.exe'),
				join(value, 'python.exe'),
				join(value, 'bin', 'python'),
				join(value, 'bin', 'python3'),
			]
		case EnumFindPyEnvLayout.Shim:
			return [
				join(value, 'shims', 'python.exe'),
				join(value, 'shims', 'python'),
			]
	}
}

/** PATH 目錄下直接存在的 python 可執行檔名，依平台與優先順序 */
export function getFindPyPathBinNames(platform: NodeJS.Platform): string[]
{
	return platform === 'win32'
		? ['python.exe', 'python3.exe']
		: ['python3', 'python']
}

/** PATH 目錄下直接存在的 uv 可執行檔名，依平台 */
export function getFindPyUvBinNames(platform: NodeJS.Platform): string[]
{
	return platform === 'win32'
		? ['uv.exe']
		: ['uv']
}

/** 取得 PATH 環境變數的分隔符，依注入的平台判定而非執行期平台 */
export function getFindPyPathDelimiter(platform: NodeJS.Platform): string
{
	return platform === 'win32'
		? FIND_PY_PATH_DELIMITER_WIN32
		: FIND_PY_PATH_DELIMITER_POSIX
}

/** 前綴目錄 (Prefix) 布局下的 python 路徑：Windows 位於根目錄，POSIX 位於 bin 底下 */
export function getFindPyPrefixPythonPaths(prefix: string, platform: NodeJS.Platform): string[]
{
	return platform === 'win32'
		? [join(prefix, 'python.exe')]
		: [
			join(prefix, 'bin', 'python'),
			join(prefix, 'bin', 'python3'),
		]
}

/** 判斷路徑是否位於 venv / .venv 目錄下，用於結果的 venv 類標註 */
export function isFindPyVenvPath(path: string): boolean
{
	return path.split(/[\\/]/).some(segment => segment === 'venv' || segment === '.venv')
}

/** 路徑正規化：去除結尾分隔符，Windows 不區分大小寫 */
function trimFindPyPath(path: string, platform: NodeJS.Platform): string
{
	const trimmed = path.replace(/[\\/]+$/, '')

	return platform === 'win32' ? trimmed.toLowerCase() : trimmed
}

/**
 * 判斷向上走訪的歷史是否已抵達磁區根目錄：
 * 歷史含根目錄本身，或含其 dirname 不變的目錄即視為抵達。
 */
export function isFindPyRootHistory(history: readonly string[], cwd: string, platform: NodeJS.Platform): boolean
{
	const root = trimFindPyPath(parse(cwd).root, platform)

	return history.some((dir) =>
	{
		const current = trimFindPyPath(dir, platform)

		return current === root || trimFindPyPath(dirname(dir), platform) === current
	})
}

/**
 * 判斷發現路徑是否屬於起始 cwd 的父路徑鏈（cwd 本身與其祖先目錄樹）。
 * 檢查不含檔案系統根目錄，否則同磁區的任意路徑都會被誤判為屬於該鏈。
 */
export function isFindPyInCwdChain(path: string, cwd: string, platform: NodeJS.Platform): boolean
{
	const target = trimFindPyPath(path, platform)
	let current = trimFindPyPath(cwd, platform)

	for (;;)
	{
		if (trimFindPyPath(dirname(current), platform) === current)
		{
			return false
		}

		if (pathInsideDirectory(target, current))
		{
			return true
		}

		current = trimFindPyPath(dirname(current), platform)
	}
}

/**
 * 判斷路徑是否位於指定根目錄之下（含根目錄本身）。
 * 用於環境變數指向的專案環境目錄與專案根的落點校驗。
 */
export function isFindPyPathInsideRoot(path: string, root: string, platform: NodeJS.Platform): boolean
{
	return pathInsideDirectory(trimFindPyPath(path, platform), trimFindPyPath(root, platform))
}

/** 以固定樣式比對相對路徑的萬用字元（僅支援單層 `*`，不跨層展開） */
export function isFindPyGlobMatch(relativePath: string, pattern: string): boolean
{
	const source = pattern
		.replace(/[.+^${}()|[\]\\]/g, '\\$&')
		.replace(/\*/g, '[^/]*')

	return new RegExp(`^${source}$`).test(relativePath.replace(/\\/g, '/'))
}

/** 系統路徑探測單元：一個磁區根目錄與其頂層安裝目錄樣式 */
export interface IFindPySystemProbe {
	/** 探測的磁區根目錄 */
	root: string
	/** 相對根目錄的固定樣式（含單層 `*`，不跨層展開） */
	patterns: readonly string[]
}

/**
 * 組裝頂層安裝目錄的探測清單：
 * - 起始 cwd 所在磁區：僅於向上搜尋抵達磁區根目錄時納入，不跨磁區。
 * - 系統磁區：由 home / USERPROFILE 等環境變數與 homedir() 推斷，
 *   僅於啟用 allowSystem 選項時納入（可與 cwd 同磁區，以去重保底）。
 */
export function getFindPySystemProbes(options: {
	platform: NodeJS.Platform
	cwd: string
	homedir: string
	env: Record<string, string | undefined>
	reachedRoot: boolean
	allowSystem: boolean
}): IFindPySystemProbe[]
{
	const {
		platform,
		cwd,
		homedir,
		env,
		reachedRoot,
		allowSystem,
	} = options

	if (platform !== 'win32')
	{
		return []
	}

	const home = env.USERPROFILE || env.HOME || homedir
	const homeRoot = parse(home).root
	const cwdRoot = parse(cwd).root
	const userName = basename(home)
	const probes = new Map<string, IFindPySystemProbe>()

	function addProbe(root: string): void
	{
		/** 鍵以正規化路徑去重，root 保留原始大小寫供探測與回報 */
		const key = trimFindPyPath(root, platform)
		if (probes.has(key))
		{
			return
		}

		const patterns = [
			'Python*/python.exe',
			'Program Files/Python*/python.exe',
		]

		/** 使用者級安裝目錄（AppData）僅於家目錄同屬該磁區時可由該根目錄抵達 */
		if (key === trimFindPyPath(homeRoot, platform))
		{
			patterns.push(`Users/${userName}/AppData/Local/Programs/Python/Python*/python.exe`)
		}

		probes.set(key, {
			root,
			patterns,
		})
	}

	if (reachedRoot)
	{
		addProbe(cwdRoot)
	}

	if (allowSystem)
	{
		addProbe(homeRoot)
	}

	return [...probes.values()]
}

/** 目錄與可執行檔名的笛卡尔积 (Cartesian Product)，過濾空目錄項 */
export function buildFindPyBinCandidates(dirs: readonly string[], binNames: readonly string[]): string[]
{
	const candidates: string[] = []

	for (const dir of dirs)
	{
		if (!dir)
		{
			continue
		}

		for (const binName of binNames)
		{
			candidates.push(join(dir, binName))
		}
	}

	return candidates
}

/** 常見的 python 安裝位置：conda 前綴、pyenv 與系統級 conda */
export function getFindPyCommonPythonPaths(options: {
	platform: NodeJS.Platform
	homedir: string
	env: Record<string, string | undefined>
}): string[]
{
	const {
		platform,
		homedir,
		env,
	} = options

	const paths: string[] = []

	for (const condaName of FIND_PY_COMMON_CONDA_NAMES)
	{
		paths.push(...getFindPyPrefixPythonPaths(join(homedir, condaName), platform))
	}

	if (platform === 'win32')
	{
		paths.push(join(homedir, '.pyenv', 'pyenv-win', 'shims', 'python.exe'))

		/** 系統級 conda 由 ProgramData 決定，未設定時不硬編碼預設磁碟機 */
		const programData = env.ProgramData
		if (programData)
		{
			for (const condaName of FIND_PY_COMMON_CONDA_NAMES)
			{
				paths.push(...getFindPyPrefixPythonPaths(join(programData, condaName), platform))
			}
		}
	}
	else
	{
		paths.push(join(homedir, '.pyenv', 'shims', 'python'))

		/** 非 Windows 的預設安裝目錄：發行版套件、usr/local 與 Homebrew */
		paths.push(
			'/usr/bin/python3',
			'/usr/bin/python',
			'/usr/local/bin/python3',
			'/usr/local/bin/python',
			'/opt/homebrew/bin/python3',
			'/opt/homebrew/bin/python',
		)
	}

	return paths
}

/** 常見的 uv 安裝位置：官方安裝器與 cargo 的使用者級目錄 */
export function getFindPyCommonUvDirs(homedir: string): string[]
{
	return [
		join(homedir, '.local', 'bin'),
		join(homedir, '.cargo', 'bin'),
	]
}
