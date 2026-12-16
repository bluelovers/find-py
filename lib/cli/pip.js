"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildFindPyPipOptions = buildFindPyPipOptions;
exports.resolveFindPyPipOption = resolveFindPyPipOption;
exports.forwardFindPyPip = forwardFindPyPip;
const upath2_1 = require("upath2");
const candidates_1 = require("../candidates");
const format_1 = require("../format");
const types_1 = require("../types");
const forward_1 = require("./forward");
const select_1 = require("./select");
/**
 * 建立 uv pip 方案 (Create Uv Option)：
 * 以 uv 代為呼叫 pip
 *
 * @param executable - uv 執行檔路徑
 * @returns uv pip 方案
 */
function createFindPyUvOption(executable) {
    return {
        kind: types_1.EnumFindPyPipKind.Uv,
        executable,
        args: ['pip'],
    };
}
/**
 * 建立傳統的 python -m pip 方案 (Create Module Option)
 *
 * @param executable - python 執行檔路徑
 * @returns python -m pip 方案
 */
function createFindPyModuleOption(executable) {
    return {
        kind: types_1.EnumFindPyPipKind.Module,
        executable,
        args: ['-m', 'pip'],
    };
}
/**
 * 建立可轉發的 pip 方案清單 (Build Pip Options)：
 * 偵測到 pip 時依其決定——uv pip 附帶傳統的 python -m pip 兩者可選，
 * python -m pip 僅此一項；未偵測到 pip（null）時列出所有可用的 uv 與
 * python（涵蓋專案內、環境變數與系統來源的探測命中），不以 venv 存在與否過濾
 *
 * @param result - 偵測結果
 * @returns 可轉發的方案清單，全部落空為空陣列
 */
function buildFindPyPipOptions(result) {
    const { pip, python, uv, probed, system, } = result;
    /** 偵測到 pip 方案時只呈現對應方案，不展開其餘候選 */
    if (pip && python) {
        if (pip.kind === types_1.EnumFindPyPipKind.Uv) {
            return [
                pip,
                createFindPyModuleOption(python.path),
            ];
        }
        return [pip];
    }
    const uvBinNames = new Set((0, candidates_1.getFindPyUvBinNames)(system.platform).map(name => name.toLowerCase()));
    const options = [];
    const seen = new Set();
    function add(option) {
        /** Windows 路徑不區分大小寫，其餘平台保留原樣 */
        const executable = system.platform === 'win32'
            ? option.executable.toLowerCase()
            : option.executable;
        const key = `${option.kind} ${executable}`;
        if (!seen.has(key)) {
            seen.add(key);
            options.push(option);
        }
    }
    if (uv) {
        add(createFindPyUvOption(uv.path));
    }
    /** 探測記錄僅涵蓋 python 與 uv 的候選：uv 檔名歸 uv，其餘歸 python */
    for (const probe of probed) {
        if (!probe.found) {
            continue;
        }
        const isUv = uvBinNames.has((0, upath2_1.basename)(probe.path).toLowerCase());
        add(isUv
            ? createFindPyUvOption(probe.path)
            : createFindPyModuleOption(probe.path));
    }
    return options;
}
/**
 * 比對偵測到的 pip 方案 (Match Detected Pip)：以形式與執行檔定位對應選項
 *
 * @param options - 可轉發的方案清單
 * @param pip - 偵測到的 pip 方案
 * @returns 對應的方案，無符合為 null
 */
function matchFindPyPipOption(options, pip) {
    var _a;
    return (_a = options.find(option => option.kind === pip.kind
        && option.executable === pip.executable
        && option.args.join(' ') === pip.args.join(' '))) !== null && _a !== void 0 ? _a : null;
}
/**
 * 決定要轉發的 pip 方案 (Resolve Pip Option)：
 * 方案僅一項時直接採用不詢問；偵測到 uv pip 時可於互動下於兩者間選擇，
 * `--yes` 與非互動環境則沿用偵測結果；未偵測到 pip 時強制顯示所有可用方案——
 * 互動下詢問，無法互動則顯示後交由呼叫端以 exit 1 結束
 *
 * @param parsed - yargs 解析結果；yes、json 與 interactive 決定詢問可用性
 * @param result - 偵測結果
 * @returns 要轉發的方案；無可用方案或無法決定為 null
 */
async function resolveFindPyPipOption(parsed, result) {
    var _a;
    const scheme = {
        name: types_1.EnumFindPySchemeName.Pip,
        format: format_1.formatFindPyPip,
    };
    const options = buildFindPyPipOptions(result);
    if (options.length === 0) {
        (0, select_1.reportFindPySelectMissing)(scheme.name);
        return null;
    }
    /** JSON 模式為機器輸出，不混入詢問 */
    const interactive = (0, select_1.isFindPyPromptAvailable)(parsed);
    if (!result.pip) {
        /** 無法互動時顯示方案後交由呼叫端以 exit 1 結束 */
        if (!interactive) {
            (0, select_1.reportFindPySelectUnavailable)(scheme, options);
            return null;
        }
        return await (0, select_1.promptFindPySelectOption)(scheme, options, options[0]);
    }
    const preferred = (_a = matchFindPyPipOption(options, result.pip)) !== null && _a !== void 0 ? _a : options[0];
    return await (0, select_1.decideFindPySelectOption)(scheme, parsed, options, preferred);
}
/**
 * 轉發 pip 指令 (Forward Pip Command)：印出生效 cwd 與完整指令後，
 * 以參數陣列直接啟動子行程（不经 shell），回傳其結束碼
 *
 * @param cwd - 生效的工作目錄
 * @param option - 採用的 pip 方案
 * @param forwarded - 轉發給 pip 的參數
 * @param parsed - yargs 解析結果；dry-run 決定僅印出指令不執行
 * @returns 子行程結束碼；dry-run 為 0，啟動失敗為 1
 */
function forwardFindPyPip(cwd, option, forwarded, parsed) {
    return (0, forward_1.forwardFindPyCommand)(cwd, option.executable, [...option.args, ...forwarded], 'pip', parsed);
}
//# sourceMappingURL=pip.js.map