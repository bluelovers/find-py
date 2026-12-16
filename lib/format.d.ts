import { type IFindPyMissReport, type IFindPyPipMatch } from './types';
/**
 * 將最佳 pip 指令格式化為可讀字串 (Format Pip Command)：
 * uv pip 顯示為 `uv pip`，傳統形式顯示為 `python -m pip`
 *
 * @param pip - 最佳 pip 指令，無結果為 null
 * @returns 可讀的指令字串，無結果為 null
 */
export declare function formatFindPyPip(pip: IFindPyPipMatch | null): string | null;
/**
 * 將未找到結論格式化為可讀字串 (Format Miss Report)：
 * 以列舉值表達已落空的策略與未執行的策略（含原因），保持語言中立
 *
 * @param miss - 未找到結論，已找到 python 為 null
 * @returns 可讀的結論字串，已找到 python 為 null
 */
export declare function formatFindPyMiss(miss: IFindPyMissReport | null): string | null;
