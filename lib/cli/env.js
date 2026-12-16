"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isFindPyInteractiveAvailable = isFindPyInteractiveAvailable;
const tslib_1 = require("tslib");
const node_process_1 = tslib_1.__importDefault(require("node:process"));
const ci_info_1 = require("ci-info");
const env_bool_1 = require("env-bool");
/**
 * 讀取布林型環境變數 (Read Boolean Env)：未設定時回傳 undefined，
 * 設定值以 envBool2 解析布林語意（1/true/yes/on 等為真值，其餘為假值）
 *
 * @param value - 環境變數字串 (Env String)
 */
function readFindPyBooleanEnv(value) {
    return value === undefined ? undefined : (0, env_bool_1.envBool2)(value);
}
/**
 * 判定互動詢問是否可用 (Interactive Availability)：
 * FIND_PY_DISABLE_INTERACTIVE 為最高優先——明確設定時直接決定結果，
 * 覆蓋 CLI 與 CI / TTY 的判定；其次 CLI --interactive 明確指定時依其決定；
 * 皆未設定時依 isCI 與標準輸入 TTY 判定，CI 環境無人回應詢問、
 * 標準輸入非 TTY 時不可用
 *
 * @param parsed - yargs 解析結果；interactive 選項明確設定時優先於 CI / TTY 判定
 * @returns interactive 可用為 true
 */
function isFindPyInteractiveAvailable(parsed) {
    const disabled = readFindPyBooleanEnv(node_process_1.default.env.FIND_PY_DISABLE_INTERACTIVE);
    if (disabled !== undefined) {
        return !disabled;
    }
    if ((parsed === null || parsed === void 0 ? void 0 : parsed.interactive) !== undefined) {
        return parsed.interactive;
    }
    return !ci_info_1.isCI && Boolean(node_process_1.default.stdin.isTTY);
}
//# sourceMappingURL=env.js.map