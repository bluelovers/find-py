"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectFindPyPythonViaEnv = detectFindPyPythonViaEnv;
exports.snapshotFindPyEnv = snapshotFindPyEnv;
exports.buildFindPyEnvWarnings = buildFindPyEnvWarnings;
const upath2_1 = require("upath2");
const candidates_1 = require("./candidates");
const probe_1 = require("./probe");
const types_1 = require("./types");
/**
 * 由環境變數 (Environment Variable) 偵測 python：明確設定優先於檔案系統推測，
 * 因為環境變數代表使用者或啟動腳本的刻意選擇。
 *
 * @param deps - 注入的環境依賴
 * @param recorder - 探測記錄器
 * @returns 首個命中，全部落空則回傳 null
 */
function detectFindPyPythonViaEnv(deps, recorder) {
    /** 規則表已依優先順序排列，命中即返回，後續規則不再探測 */
    for (const rule of candidates_1.FIND_PY_ENV_RULES) {
        for (const key of rule.keys) {
            /** 未設定或空字串的變數不構成候選，且不產生探測雜訊 */
            const value = deps.env[key];
            if (!value) {
                continue;
            }
            /** 相對路徑（如 UV_PROJECT_ENVIRONMENT 的專案相對值）以起始目錄解析後探測 */
            const matchPath = (0, probe_1.probeFindPyFirstPath)(recorder, (0, candidates_1.getFindPyEnvLayoutPaths)(rule.layout, value)
                .map(path => (0, candidates_1.resolveFindPyEnvPath)(path, deps.cwd)), types_1.EnumFindPySource.Env);
            if (matchPath) {
                return {
                    path: matchPath,
                    source: types_1.EnumFindPySource.Env,
                    dir: (0, upath2_1.dirname)(matchPath),
                    /** 目錄布局環境變數值即為發現根目錄；相對值以起始目錄解析為絕對路徑 */
                    root: rule.layout === types_1.EnumFindPyEnvLayout.EnvDir ? (0, candidates_1.resolveFindPyEnvPath)(value, deps.cwd) : null,
                    /** venv 類環境變數明確指向虛擬環境，其餘依路徑結構判定 */
                    venv: candidates_1.FIND_PY_ENV_ROOTED_KEYS.includes(key) || (0, candidates_1.isFindPyVenvPath)(matchPath),
                    outsideCwd: !(0, candidates_1.isFindPyInCwdChain)(matchPath, deps.cwd, deps.platform),
                };
            }
        }
    }
    return null;
}
/**
 * 建立環境變數快照 (Environment Snapshot) 供結果回報；
 * 鍵集合由候選模組單一維護，偵測用鍵自動涵蓋。
 *
 * @param env - 環境變數來源
 * @returns 鍵存在與否皆明確記錄的快照
 */
function snapshotFindPyEnv(env) {
    const snapshot = {};
    for (const key of candidates_1.FIND_PY_ENV_KEYS) {
        snapshot[key] = env[key];
    }
    return snapshot;
}
/**
 * 建立專案環境變數的落點警告 (Build Env Warnings)：
 * VIRTUAL_ENV / UV_PROJECT_ENVIRONMENT 代表專案環境目錄，
 * 其值落在向上搜尋的專案根之外即代表環境變數可能已過期或屬於其他專案。
 * 未能確定專案根（向上搜尋未命中）時無法判定，不產生警告。
 *
 * @param env - 環境變數來源
 * @param projectRoot - 向上搜尋命中的專案根目錄；未命中為 null
 * @param cwd - 偵測起始目錄，供相對路徑解析
 * @param platform - 注入的平台，供路徑正規化
 * @returns 警告字串列表；無需警告時為空
 */
function buildFindPyEnvWarnings(env, projectRoot, cwd, platform) {
    if (!projectRoot) {
        return [];
    }
    const warnings = [];
    for (const key of candidates_1.FIND_PY_ENV_ROOTED_KEYS) {
        const value = env[key];
        if (!value) {
            continue;
        }
        const target = (0, candidates_1.resolveFindPyEnvPath)(value, cwd);
        if (!(0, candidates_1.isFindPyPathInsideRoot)(target, projectRoot, platform)) {
            warnings.push(`${key}=${target} is outside project root ${projectRoot}`);
        }
    }
    return warnings;
}
//# sourceMappingURL=detect-env.js.map