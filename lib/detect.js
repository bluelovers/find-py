"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectFindPy = detectFindPy;
exports.detectFindPyPython = detectFindPyPython;
exports.detectFindPyUv = detectFindPyUv;
const upath2_1 = require("upath2");
const candidates_1 = require("./candidates");
const detect_inspect_1 = require("./detect-inspect");
const detect_env_1 = require("./detect-env");
const detect_fs_1 = require("./detect-fs");
const detect_system_1 = require("./detect-system");
const probe_1 = require("./probe");
const runtime_1 = require("./runtime");
const system_info_1 = require("./system-info");
const types_1 = require("./types");
/** 將選項與執行環境預設值合併為依賴；僅覆寫明確給定的欄位 */
function resolveFindPyDeps(options) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const defaults = (0, runtime_1.getDefaultFindPyDeps)();
    return {
        env: (_a = options.env) !== null && _a !== void 0 ? _a : defaults.env,
        platform: (_b = options.platform) !== null && _b !== void 0 ? _b : defaults.platform,
        cwd: (_c = options.cwd) !== null && _c !== void 0 ? _c : defaults.cwd,
        homedir: (_d = options.homedir) !== null && _d !== void 0 ? _d : defaults.homedir,
        exists: (_e = options.exists) !== null && _e !== void 0 ? _e : defaults.exists,
        search: (_f = options.search) !== null && _f !== void 0 ? _f : defaults.search,
        execPython: (_g = options.execPython) !== null && _g !== void 0 ? _g : defaults.execPython,
        execCommand: (_h = options.execCommand) !== null && _h !== void 0 ? _h : defaults.execCommand,
    };
}
/** 最後手段策略：唯有全部候選落空才執行 python，並記錄該次嘗試 */
function detectFindPyPythonViaExec(deps, recorder) {
    const resolved = deps.execPython();
    const probedPath = resolved !== null && resolved !== void 0 ? resolved : candidates_1.FIND_PY_EXEC_COMMAND;
    if (!recorder.record(probedPath, types_1.EnumFindPySource.Exec, resolved !== null)) {
        return null;
    }
    /** 由啟動指令解析出的路徑不帶 venv 語意，venv 類僅由路徑結構或環境變數標註 */
    return {
        path: probedPath,
        source: types_1.EnumFindPySource.Exec,
        dir: resolved ? (0, upath2_1.dirname)(resolved) : null,
        root: null,
        venv: false,
        outsideCwd: !(0, candidates_1.isFindPyInCwdChain)(probedPath, deps.cwd, deps.platform),
    };
}
/**
 * 選出最佳 pip 指令 (Select Best Pip)：發現環境為 venv 且 uv 存在時以 uv pip 代管，
 * 其餘（含非 venv 與 uv 缺落）回退傳統的 python -m pip。
 *
 * @param python - python 偵測命中，落空為 null
 * @param uv - uv 偵測命中，落空為 null
 * @returns 依發現環境選出的 pip 指令，無 python 時為 null
 */
function selectFindPyPip(python, uv) {
    if (!python) {
        return null;
    }
    if (python.venv && uv) {
        return {
            kind: types_1.EnumFindPyPipKind.Uv,
            executable: uv.path,
            args: ['pip'],
        };
    }
    return {
        kind: types_1.EnumFindPyPipKind.Module,
        executable: python.path,
        args: ['-m', 'pip'],
    };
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
function selectFindPyBest(python, uv, ignoreEnv) {
    /** python 鏈短路執行，同一來源至多一筆命中 */
    function fromPython(source) {
        return (python === null || python === void 0 ? void 0 : python.source) === source
            ? {
                match: python,
                uv: false,
            }
            : null;
    }
    const uvCandidate = uv
        ? {
            match: uv,
            uv: true,
        }
        : null;
    const ordered = ignoreEnv
        ? [
            fromPython(types_1.EnumFindPySource.Search),
            fromPython(types_1.EnumFindPySource.Env),
            uvCandidate,
            fromPython(types_1.EnumFindPySource.Path),
            fromPython(types_1.EnumFindPySource.System),
            fromPython(types_1.EnumFindPySource.Common),
            fromPython(types_1.EnumFindPySource.Exec),
        ]
        : [
            fromPython(types_1.EnumFindPySource.Env),
            fromPython(types_1.EnumFindPySource.Search),
            uvCandidate,
            fromPython(types_1.EnumFindPySource.Path),
            fromPython(types_1.EnumFindPySource.System),
            fromPython(types_1.EnumFindPySource.Common),
            fromPython(types_1.EnumFindPySource.Exec),
        ];
    const best = ordered.find(candidate => candidate !== null);
    return best
        ? {
            path: best.match.path,
            source: best.match.source,
            uv: best.uv,
        }
        : null;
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
async function runFindPyPythonChain(deps, recorder, allowExec, allowSystem, ignoreEnv) {
    var _a, _b, _c, _d, _e, _f;
    /** 未忽略環境變數時其為首選：代表刻意設定，優先於任何推測 */
    if (!ignoreEnv) {
        const envMatch = (0, detect_env_1.detectFindPyPythonViaEnv)(deps, recorder);
        if (envMatch) {
            /** 專案環境目錄需要專案根做落點校驗；其餘環境變數不涉及故不補跑搜尋 */
            const needsRoot = candidates_1.FIND_PY_ENV_ROOTED_KEYS.some(key => deps.env[key]);
            const searchOutcome = needsRoot
                ? await (0, detect_fs_1.detectFindPyPythonViaSearch)(deps, recorder)
                : null;
            return {
                match: envMatch,
                searchRoot: (_b = (_a = searchOutcome === null || searchOutcome === void 0 ? void 0 : searchOutcome.match) === null || _a === void 0 ? void 0 : _a.root) !== null && _b !== void 0 ? _b : null,
            };
        }
    }
    const searchOutcome = await (0, detect_fs_1.detectFindPyPythonViaSearch)(deps, recorder);
    const searchRoot = (_d = (_c = searchOutcome.match) === null || _c === void 0 ? void 0 : _c.root) !== null && _d !== void 0 ? _d : null;
    if (searchOutcome.match) {
        return {
            match: searchOutcome.match,
            searchRoot,
        };
    }
    /** 忽略環境變數時其排在向上搜尋之後，仍會被探測 */
    if (ignoreEnv) {
        const envMatch = (0, detect_env_1.detectFindPyPythonViaEnv)(deps, recorder);
        if (envMatch) {
            return {
                match: envMatch,
                searchRoot,
            };
        }
    }
    const match = (_f = (_e = (0, detect_fs_1.detectFindPyPythonViaPath)(deps, recorder)) !== null && _e !== void 0 ? _e : await (0, detect_system_1.detectFindPyPythonViaSystem)(deps, recorder, searchOutcome.reachedRoot, allowSystem)) !== null && _f !== void 0 ? _f : (0, detect_fs_1.detectFindPyPythonViaCommon)(deps, recorder);
    if (match || !allowExec) {
        return {
            match,
            searchRoot,
        };
    }
    return {
        match: detectFindPyPythonViaExec(deps, recorder),
        searchRoot,
    };
}
/** uv 偵測鏈：PATH → 常見位置；uv 本體無標準環境變數指向，故不設環境策略 */
function runFindPyUvChain(deps, recorder) {
    var _a;
    return (_a = (0, detect_fs_1.detectFindPyUvViaPath)(deps, recorder)) !== null && _a !== void 0 ? _a : (0, detect_fs_1.detectFindPyUvViaCommon)(deps, recorder);
}
/**
 * 跨環境偵測 python 與 uv，回傳完整結果。
 *
 * @param options - 偵測選項；未給定者沿用執行環境預設值
 * @returns uv、環境變數快照、最佳結果、pip 指令、執行探測、未找到結論、最初發現的 python 路徑與完整探測列表
 */
async function detectFindPy(options = {}) {
    const deps = resolveFindPyDeps(options);
    const recorder = (0, probe_1.createFindPyProbeRecorder)(deps.exists);
    const env = (0, detect_env_1.snapshotFindPyEnv)(deps.env);
    const ignoreEnv = options.ignoreEnv === true;
    const chain = await runFindPyPythonChain(deps, recorder, options.allowExec !== false, options.allowSystem === true, ignoreEnv);
    const python = chain.match;
    const uv = runFindPyUvChain(deps, recorder);
    /** 專案環境目錄落在專案根之外即回報警告，供環境變數過期的判讀 */
    const warnings = (0, detect_env_1.buildFindPyEnvWarnings)(env, chain.searchRoot, deps.cwd, deps.platform);
    /** 執行探測預設啟用：未以 disableInspect 停用時執行並報告版本、可用性與架構 */
    const disableInspect = options.disableInspect === true;
    const pythonInspect = disableInspect ? null : (0, detect_inspect_1.inspectFindPyPython)(deps, python);
    const uvVersion = disableInspect ? null : (0, detect_inspect_1.inspectFindPyUv)(deps, uv);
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
        system: (0, system_info_1.snapshotFindPySystem)(),
        best: selectFindPyBest(python, uv, ignoreEnv),
        pip: selectFindPyPip(python, uv),
        miss: python ? null : (0, detect_inspect_1.buildFindPyMissReport)(recorder.probed),
        probed: recorder.probed,
    };
}
/**
 * 僅偵測 python。
 *
 * @param options - 偵測選項；未給定者沿用執行環境預設值
 * @returns 首個命中，全部落空則回傳 null
 */
async function detectFindPyPython(options = {}) {
    const deps = resolveFindPyDeps(options);
    const recorder = (0, probe_1.createFindPyProbeRecorder)(deps.exists);
    const chain = await runFindPyPythonChain(deps, recorder, options.allowExec !== false, options.allowSystem === true, options.ignoreEnv === true);
    return chain.match;
}
/**
 * 僅偵測 uv。
 *
 * @param options - 偵測選項；未給定者沿用執行環境預設值
 * @returns 首個命中，全部落空則回傳 null
 */
async function detectFindPyUv(options = {}) {
    const deps = resolveFindPyDeps(options);
    const recorder = (0, probe_1.createFindPyProbeRecorder)(deps.exists);
    return runFindPyUvChain(deps, recorder);
}
//# sourceMappingURL=detect.js.map