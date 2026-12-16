"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveFindPyCwd = resolveFindPyCwd;
const tslib_1 = require("tslib");
const node_process_1 = tslib_1.__importDefault(require("node:process"));
const p = tslib_1.__importStar(require("@clack/prompts"));
const env_1 = require("./env");
/**
 * 決定搜尋起始目錄 (Resolve Cwd)：--cwd 明確指定時直接沿用；
 * 未指定且互動可用時詢問是否輸入，不輸入（含取消、否與空白）
 * 則從目前路徑開始搜尋；非互動環境不詢問以免阻塞 CI
 *
 * @param parsed - yargs 解析結果；cwd、json 與 interactive 皆取自於此
 * @returns 生效的搜尋起始目錄
 */
async function resolveFindPyCwd(parsed) {
    var _a;
    if ((_a = parsed.cwd) === null || _a === void 0 ? void 0 : _a.length) {
        return parsed.cwd;
    }
    /** JSON 模式為機器輸出，無人回應詢問，直接取目前路徑 */
    if (parsed.json || !(0, env_1.isFindPyInteractiveAvailable)(parsed)) {
        return node_process_1.default.cwd();
    }
    const shouldInput = await p.confirm({
        message: 'Input cwd explicitly?',
        initialValue: false,
    });
    /** 取消（Ctrl+C）與否皆從目前路徑開始搜尋 */
    if (p.isCancel(shouldInput) || !shouldInput) {
        return node_process_1.default.cwd();
    }
    const input = await p.text({
        message: 'Working directory',
        placeholder: node_process_1.default.cwd(),
    });
    /** 取消、空白輸入皆回退目前路徑，使詢問永遠可安全跳過 */
    if (p.isCancel(input) || !(input === null || input === void 0 ? void 0 : input.trim())) {
        return node_process_1.default.cwd();
    }
    return input.trim();
}
//# sourceMappingURL=tty-interactive.js.map