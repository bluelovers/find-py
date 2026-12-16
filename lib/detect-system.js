"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectFindPyPythonViaSystem = detectFindPyPythonViaSystem;
const upath2_1 = require("upath2");
const candidates_1 = require("./candidates");
const types_1 = require("./types");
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
async function detectFindPyPythonViaSystem(deps, recorder, reachedRoot, allowSystem) {
    const probes = (0, candidates_1.getFindPySystemProbes)({
        platform: deps.platform,
        cwd: deps.cwd,
        homedir: deps.homedir,
        env: deps.env,
        reachedRoot,
        allowSystem,
    });
    for (const probe of probes) {
        const result = await deps.search(probe.patterns, probe.root);
        if (!result) {
            continue;
        }
        let hitPath = null;
        for (const pattern of probe.patterns) {
            const matched = result.value.filter(value => (0, candidates_1.isFindPyGlobMatch)(value, pattern));
            /** 萬用樣式無命中時以樣式本身記入探測列表，表達該位置已被檢查 */
            if (matched.length === 0) {
                recorder.record((0, upath2_1.join)(probe.root, pattern), types_1.EnumFindPySource.System, false);
                continue;
            }
            for (const value of matched) {
                const path = (0, upath2_1.join)(probe.root, value);
                recorder.record(path, types_1.EnumFindPySource.System, true);
                hitPath !== null && hitPath !== void 0 ? hitPath : (hitPath = path);
            }
        }
        if (hitPath) {
            return {
                path: hitPath,
                source: types_1.EnumFindPySource.System,
                dir: (0, upath2_1.dirname)(hitPath),
                /** 探測根目錄即為磁區根，作為發現根目錄回報；以 upath2 正規化為正斜線 */
                root: (0, upath2_1.normalize)(probe.root),
                venv: false,
                outsideCwd: !(0, candidates_1.isFindPyInCwdChain)(hitPath, deps.cwd, deps.platform),
            };
        }
    }
    return null;
}
//# sourceMappingURL=detect-system.js.map