import { type IFindPyPipMatch, type IFindPyResult } from '../types';
import type { IFindPyParsedYargs } from './yargs-setting';
/**
 * 建立可轉發的 pip 方案清單 (Build Pip Options)：
 * 偵測到 pip 時依其決定——uv pip 附帶傳統的 python -m pip 兩者可選，
 * python -m pip 僅此一項；未偵測到 pip（null）時列出所有可用的 uv 與
 * python（涵蓋專案內、環境變數與系統來源的探測命中），不以 venv 存在與否過濾
 *
 * @param result - 偵測結果
 * @returns 可轉發的方案清單，全部落空為空陣列
 */
export declare function buildFindPyPipOptions(result: IFindPyResult): IFindPyPipMatch[];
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
export declare function resolveFindPyPipOption(parsed: IFindPyParsedYargs, result: IFindPyResult): Promise<IFindPyPipMatch | null>;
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
export declare function forwardFindPyPip(cwd: string, option: IFindPyPipMatch, forwarded: readonly string[], parsed: IFindPyParsedYargs): Promise<number>;
