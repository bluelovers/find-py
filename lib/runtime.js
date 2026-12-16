"use strict";
/// <reference types="node" />
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDefaultFindPyDeps = getDefaultFindPyDeps;
const node_child_process_1 = require("node:child_process");
const node_fs_1 = require("node:fs");
const node_os_1 = require("node:os");
const glob_search_1 = require("glob-search");
const candidates_1 = require("./candidates");
/**
 * 向上搜尋的 I/O 邊界：空結果與套件例外一律轉為 null，
 * 使偵測鏈在未知環境下仍能繼續，而非於此處中斷。
 */
async function searchFindPyPatterns(patterns, cwd) {
    var _a, _b, _c;
    try {
        const ret = await (0, glob_search_1.globSearch)([
            ...patterns,
        ], {
            cwd,
            stopPath: false,
            disableThrowWhenEmpty: true,
        });
        return {
            value: (_a = ret.value) !== null && _a !== void 0 ? _a : [],
            cwd: (_b = ret.cwd) !== null && _b !== void 0 ? _b : cwd,
            history: (_c = ret.history) !== null && _c !== void 0 ? _c : [],
        };
    }
    catch {
        return null;
    }
}
/**
 * 執行指定可執行檔並回傳標準輸出 (Exec Command)。
 * 以 utf-8 輸出並強制 PYTHONIOENCODING，避免 CJK 路徑經主控台代碼頁轉換後失真。
 */
function execFindPyCommand(file, args) {
    const run = (0, node_child_process_1.spawnSync)(file, [
        ...args,
    ], {
        encoding: 'utf8',
        timeout: 5000,
        windowsHide: true,
        env: {
            ...process.env,
            PYTHONIOENCODING: 'utf-8',
        },
    });
    /** 結束碼非 0（含命令無法啟動）即判定不可用 */
    if (run.status !== 0) {
        return null;
    }
    const stdout = typeof run.stdout === 'string' ? run.stdout.trim() : '';
    return stdout || null;
}
/**
 * 最後手段 (Last Resort)：執行 python 解析自身路徑。
 */
function execFindPyPython() {
    return execFindPyCommand(candidates_1.FIND_PY_EXEC_COMMAND, [
        '-c',
        'import sys; print(sys.executable)',
    ]);
}
/** 以執行環境建立預設依賴；策略端只透過合約接觸 process 與 node I/O */
function getDefaultFindPyDeps() {
    return {
        env: process.env,
        platform: process.platform,
        cwd: process.cwd(),
        homedir: (0, node_os_1.homedir)(),
        exists: node_fs_1.existsSync,
        search: searchFindPyPatterns,
        execPython: execFindPyPython,
        execCommand: execFindPyCommand,
    };
}
//# sourceMappingURL=runtime.js.map