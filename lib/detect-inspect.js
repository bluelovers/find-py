"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inspectFindPyPython = inspectFindPyPython;
exports.inspectFindPyUv = inspectFindPyUv;
exports.buildFindPyMissReport = buildFindPyMissReport;
const types_1 = require("./types");
/**
 * 執行探測腳本 (Inspect Script)：一次啟動行程即輸出版本、發行版與架構，
 * 避免逐項執行拖慢偵測
 */
const FIND_PY_INSPECT_SCRIPT = [
    'import json, platform, struct',
    `print(json.dumps({`
        + `'version': platform.python_version(), `
        + `'implementation': platform.python_implementation(), `
        + `'bits': struct.calcsize('P') * 8`
        + `}))`,
].join('; ');
/** python 偵測鏈的全部策略來源：用於推論哪些策略未執行 */
const FIND_PY_ALL_SOURCES = [
    types_1.EnumFindPySource.Env,
    types_1.EnumFindPySource.Search,
    types_1.EnumFindPySource.Path,
    types_1.EnumFindPySource.System,
    types_1.EnumFindPySource.Common,
    types_1.EnumFindPySource.Exec,
];
/**
 * 執行 python 取得版本、發行版與架構 (Inspect Python)：
 * 執行成功即代表該路徑可用，執行失敗（如損壞的 venv）回報 usable=false 與 null 欄位
 *
 * @param deps - 注入的環境依賴
 * @param python - python 命中，落空為 null
 * @returns 執行探測結果，無命中為 null
 */
function inspectFindPyPython(deps, python) {
    if (!python) {
        return null;
    }
    const stdout = deps.execCommand(python.path, [
        '-c',
        FIND_PY_INSPECT_SCRIPT,
    ]);
    if (stdout === null) {
        return {
            usable: false,
            version: null,
            implementation: null,
            bits: null,
        };
    }
    try {
        const parsed = JSON.parse(stdout);
        return {
            usable: true,
            version: typeof parsed.version === 'string' ? parsed.version : null,
            implementation: typeof parsed.implementation === 'string' ? parsed.implementation : null,
            bits: typeof parsed.bits === 'number' ? parsed.bits : null,
        };
    }
    catch {
        /** 執行成功但輸出不可解析：仍屬可用，僅細節欄位為 null */
        return {
            usable: true,
            version: null,
            implementation: null,
            bits: null,
        };
    }
}
/**
 * 執行 uv 取得版本字串 (Inspect Uv)：回傳 `uv --version` 的完整輸出
 *
 * @param deps - 注入的環境依賴
 * @param uv - uv 命中，落空為 null
 * @returns 版本字串，無命中或執行失敗為 null
 */
function inspectFindPyUv(deps, uv) {
    if (!uv) {
        return null;
    }
    return deps.execCommand(uv.path, ['--version']);
}
/**
 * 建立 python 未找到的結論 (Build Miss Report)：
 * 以探測記錄推論已落空與未執行的策略，未執行原因依策略語意判定
 *
 * @param probed - 完整探測記錄
 * @returns 未找到結論
 */
function buildFindPyMissReport(probed) {
    const ran = new Set(probed.map(probe => probe.source));
    const missed = FIND_PY_ALL_SOURCES.filter(source => ran.has(source));
    const notRun = FIND_PY_ALL_SOURCES
        .filter(source => !ran.has(source))
        .map(source => ({
        source,
        reason: resolveFindPySkipReason(source, ran),
    }));
    return {
        missed,
        notRun,
    };
}
/**
 * 推論策略未執行的原因 (Resolve Skip Reason)：
 * 環境變數無相關設定屬未配置、系統目錄依賴向上搜尋抵達磁區根、
 * 最後手段僅於 allowExec 啟用時執行，其餘（搜尋不可用、PATH 無目錄）屬依賴不可用
 *
 * @param source - 未執行的策略
 * @param ran - 已執行的策略集合
 * @returns 未執行原因
 */
function resolveFindPySkipReason(source, ran) {
    switch (source) {
        case types_1.EnumFindPySource.Env:
            return types_1.EnumFindPySkipReason.Unconfigured;
        case types_1.EnumFindPySource.Exec:
            return types_1.EnumFindPySkipReason.Disabled;
        case types_1.EnumFindPySource.System:
            return ran.has(types_1.EnumFindPySource.Search)
                ? types_1.EnumFindPySkipReason.Disabled
                : types_1.EnumFindPySkipReason.Unavailable;
        default:
            return types_1.EnumFindPySkipReason.Unavailable;
    }
}
//# sourceMappingURL=detect-inspect.js.map