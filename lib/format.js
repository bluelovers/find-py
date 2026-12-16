"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatFindPyPip = formatFindPyPip;
exports.formatFindPyMiss = formatFindPyMiss;
const types_1 = require("./types");
/**
 * 將最佳 pip 指令格式化為可讀字串 (Format Pip Command)：
 * uv pip 顯示為 `uv pip`，傳統形式顯示為 `python -m pip`
 *
 * @param pip - 最佳 pip 指令，無結果為 null
 * @returns 可讀的指令字串，無結果為 null
 */
function formatFindPyPip(pip) {
    if (!pip) {
        return null;
    }
    const runner = pip.kind === types_1.EnumFindPyPipKind.Uv ? 'uv' : 'python';
    return `${runner} ${pip.args.join(' ')}`;
}
/**
 * 將未找到結論格式化為可讀字串 (Format Miss Report)：
 * 以列舉值表達已落空的策略與未執行的策略（含原因），保持語言中立
 *
 * @param miss - 未找到結論，已找到 python 為 null
 * @returns 可讀的結論字串，已找到 python 為 null
 */
function formatFindPyMiss(miss) {
    if (!miss) {
        return null;
    }
    const missed = miss.missed.join(', ');
    const notRun = miss.notRun.map(skip => `${skip.source} (${skip.reason})`).join(', ');
    return `missed: ${missed}; not run: ${notRun}`;
}
//# sourceMappingURL=format.js.map