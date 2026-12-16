import {
	dirname,
	join,
	normalize,
} from 'upath2'

import {
	getFindPySystemProbes,
	isFindPyGlobMatch,
	isFindPyInCwdChain,
} from './candidates'
import {
	type IFindPyProbeRecorder,
} from './probe'
import {
	EnumFindPySource,
	type IFindPyDeps,
	type IFindPyMatch,
} from './types'

/**
 * 頂層安裝目錄 (Top-level Install Locations) 偵測：
 * - 起始 cwd 所在磁區：僅於向上搜尋抵達磁區根目錄時探測該磁區，不跨磁區。
 * - 系統磁區：由 home / USERPROFILE 等環境變數與 homedir() 推斷，
 *   僅於啟用 allowSystem 選項時探測。
 *
 * @param deps - 注入的環境依賴
 * @param recorder - 探測記錄器
 * @param reachedRoot - 向上搜尋是否抵達磁區根目錄
 * @param allowSystem - 是否允許偵測系統路徑
 * @returns 首個命中，樣式落空或搜尋不可用則回傳 null
 */
export async function detectFindPyPythonViaSystem(
	deps: IFindPyDeps,
	recorder: IFindPyProbeRecorder,
	reachedRoot: boolean,
	allowSystem: boolean,
): Promise<IFindPyMatch | null>
{
	const probes = getFindPySystemProbes({
		platform: deps.platform,
		cwd: deps.cwd,
		homedir: deps.homedir,
		env: deps.env,
		reachedRoot,
		allowSystem,
	})

	for (const probe of probes)
	{
		const result = await deps.search(probe.patterns, probe.root)

		if (!result)
		{
			continue
		}

		let hitPath: string | null = null

		for (const pattern of probe.patterns)
		{
			const matched = result.value.filter(value => isFindPyGlobMatch(value, pattern))

			/** 萬用樣式無命中時以樣式本身記入探測列表，表達該位置已被檢查 */
			if (matched.length === 0)
			{
				recorder.record(join(probe.root, pattern), EnumFindPySource.System, false)
				continue
			}

			for (const value of matched)
			{
				const path = join(probe.root, value)
				recorder.record(path, EnumFindPySource.System, true)
				hitPath ??= path
			}
		}

		if (hitPath)
		{
			return {
				path: hitPath,
				source: EnumFindPySource.System,
				dir: dirname(hitPath),
				/** 探測根目錄即為磁區根，作為發現根目錄回報；以 upath2 正規化為正斜線 */
				root: normalize(probe.root),
				venv: false,
				outsideCwd: !isFindPyInCwdChain(hitPath, deps.cwd, deps.platform),
			}
		}
	}

	return null
}
