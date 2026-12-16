"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.forwardFindPyCommand = forwardFindPyCommand;
const node_child_process_1 = require("node:child_process");
/** 顯示用的參數引號 (Quote Arg)：僅供印出，實際啟動以參數陣列傳遞不经 shell */
function quoteFindPyArg(arg) {
    return /[\s"]/.test(arg)
        ? `"${arg.replace(/"/g, '\\"')}"`
        : arg;
}
/**
 * 轉發指令予子行程 (Forward Command)：印出生效 cwd 與完整指令後，
 * 以參數陣列直接啟動子行程（不经 shell），回傳其結束碼；
 * dry-run 模式僅印出指令不啟動，回傳 0
 *
 * @param cwd - 生效的工作目錄
 * @param executable - 執行檔路徑
 * @param args - 執行參數，不含執行檔
 * @param subject - 啟動失敗訊息中的指令主體
 * @param parsed - yargs 解析結果；dry-run 決定僅印出指令不執行
 * @returns 子行程結束碼；dry-run 為 0，啟動失敗為 1
 */
function forwardFindPyCommand(cwd, executable, args, subject, parsed) {
    const command = [executable, ...args];
    console.log(`cwd: ${cwd}`);
    console.log(`$ ${command.map(quoteFindPyArg).join(' ')}`);
    /** dry-run 模式只印出指令，不啟動子行程 */
    if (parsed['dry-run'] === true) {
        console.warn('(dry-run: skip execution)');
        return Promise.resolve(0);
    }
    return new Promise((resolve) => {
        const child = (0, node_child_process_1.spawn)(executable, args, {
            cwd,
            stdio: 'inherit',
        });
        /** 啟動失敗（如路徑失效）以錯誤訊息回報，結束碼 1 */
        child.on('error', (error) => {
            console.error(`find-py-cli: failed to run ${subject}: ${error.message}`);
            resolve(1);
        });
        child.on('exit', (code) => {
            resolve(code !== null && code !== void 0 ? code : 1);
        });
    });
}
//# sourceMappingURL=forward.js.map