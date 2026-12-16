import { IFindPyResult } from '../types';
/**
 * 人類可讀的結構化輸出 (Structured Human-readable Output)：
 * 以固定區段與自動對齊的表格呈現，無 ANSI 裝飾，人可讀、agent 亦可逐列解析
 *
 * @param cwd - 生效的搜尋起始目錄
 * @param result - 偵測結果（可能已依 verbose 過濾探測列表）
 */
export declare function printFindPyResult(cwd: string, result: IFindPyResult): void;
