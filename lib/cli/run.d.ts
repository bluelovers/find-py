import { type IFindPyResult, type IFindPyRunMatch } from '../types';
import type { IFindPyParsedYargs } from './yargs-setting';
/**
 * 決定要執行的 run 方案 (Resolve Run Scheme)：
 * 方案僅一項時直接採用不詢問；uv 與 python 皆存在時可於互動下於兩者間選擇，
 * `--yes` 與非互動環境則以 uv 優先直接執行；兩者皆未偵測時列出所有其他可用方案——
 * 互動下必須明確選擇（不設預選），無法互動則顯示後交由呼叫端以 exit 1 結束
 *
 * @param parsed - yargs 解析結果；yes、json 與 interactive 決定詢問可用性
 * @param result - 偵測結果
 * @returns 要執行的 run 方案；無可用方案或無法決定為 null
 */
export declare function resolveFindPyRunOption(parsed: IFindPyParsedYargs, result: IFindPyResult): Promise<IFindPyRunMatch | null>;
/**
 * 轉發 run 指令 (Forward Run Command)：uv 方案以 `uv run` 承接參數，
 * python 方案直接以參數執行；回傳子行程結束碼
 *
 * @param cwd - 生效的工作目錄
 * @param option - 採用的 run 方案
 * @param argv - 轉發給 run 的參數
 * @param parsed - yargs 解析結果；dry-run 決定僅印出指令不執行
 * @returns 子行程結束碼；dry-run 為 0，啟動失敗為 1
 */
export declare function forwardFindPyRun(cwd: string, option: IFindPyRunMatch, argv: readonly string[], parsed: IFindPyParsedYargs): Promise<number>;
