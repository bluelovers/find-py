"use strict";
/// <reference types="node" />
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnumFindPySkipReason = exports.EnumFindPySchemeName = exports.EnumFindPyRunKind = exports.EnumFindPyPipKind = exports.EnumFindPyEnvLayout = exports.EnumFindPySource = void 0;
/** 偵測來源標籤：記錄該筆結果由哪個策略 (Strategy) 找到 */
var EnumFindPySource;
(function (EnumFindPySource) {
    /** 由環境變數 (Environment Variable) 直接指定或推導而來 */
    EnumFindPySource["Env"] = "env";
    /** 由起始目錄向上的固定樣式搜尋 (Upward Search) 找到 */
    EnumFindPySource["Search"] = "search";
    /** 由 PATH 環境變數逐項比對可執行檔名找到 */
    EnumFindPySource["Path"] = "path";
    /** 由常見安裝位置 (Common Install Locations) 找到 */
    EnumFindPySource["Common"] = "common";
    /** 由磁區根目錄的頂層安裝目錄 (Top-level Install Locations) 找到 */
    EnumFindPySource["System"] = "system";
    /** 由最後手段：執行 python 自身解析 (Last-resort Execution) 找到 */
    EnumFindPySource["Exec"] = "exec";
})(EnumFindPySource || (exports.EnumFindPySource = EnumFindPySource = {}));
/** 環境變數 (Environment Variable) 值的路徑布局 (Layout)：決定如何由值推導候選路徑 */
var EnumFindPyEnvLayout;
(function (EnumFindPyEnvLayout) {
    /** 值本身即為可執行檔路徑 */
    EnumFindPyEnvLayout["File"] = "file";
    /** 值為含 python 的目錄（venv、conda、prefix 布局） */
    EnumFindPyEnvLayout["EnvDir"] = "env-dir";
    /** 值為 pyenv 根目錄，python 位於 shims 底下 */
    EnumFindPyEnvLayout["Shim"] = "shim";
})(EnumFindPyEnvLayout || (exports.EnumFindPyEnvLayout = EnumFindPyEnvLayout = {}));
/** 最佳 pip 指令的形式 (Pip Kind)：uv pip 或傳統的 python -m pip */
var EnumFindPyPipKind;
(function (EnumFindPyPipKind) {
    /** uv pip：由 uv 代為呼叫 pip */
    EnumFindPyPipKind["Uv"] = "uv";
    /** 傳統形式：python -m pip */
    EnumFindPyPipKind["Module"] = "module";
})(EnumFindPyPipKind || (exports.EnumFindPyPipKind = EnumFindPyPipKind = {}));
/** run 子指令的執行形式 (Run Kind)：uv run 或直接以 python 執行 */
var EnumFindPyRunKind;
(function (EnumFindPyRunKind) {
    /** uv run：由 uv 代為執行指令 */
    EnumFindPyRunKind["Uv"] = "uv";
    /** 直接以 python 執行參數 */
    EnumFindPyRunKind["Python"] = "python";
})(EnumFindPyRunKind || (exports.EnumFindPyRunKind = EnumFindPyRunKind = {}));
/** 方案名稱 (Scheme Name)：方案詢問與錯誤訊息中的顯示主體 */
var EnumFindPySchemeName;
(function (EnumFindPySchemeName) {
    /** pip 子指令 */
    EnumFindPySchemeName["Pip"] = "pip";
    /** run 子指令 */
    EnumFindPySchemeName["Run"] = "run";
})(EnumFindPySchemeName || (exports.EnumFindPySchemeName = EnumFindPySchemeName = {}));
/** 策略未執行的原因 (Skip Reason) */
var EnumFindPySkipReason;
(function (EnumFindPySkipReason) {
    /** 選項停用而未執行 (Disabled by option) */
    EnumFindPySkipReason["Disabled"] = "disabled";
    /** 該來源無設定 (Unconfigured) */
    EnumFindPySkipReason["Unconfigured"] = "unconfigured";
    /** 依賴不可用（搜尋或 PATH 落空等）(Unavailable) */
    EnumFindPySkipReason["Unavailable"] = "unavailable";
})(EnumFindPySkipReason || (exports.EnumFindPySkipReason = EnumFindPySkipReason = {}));
//# sourceMappingURL=types.js.map