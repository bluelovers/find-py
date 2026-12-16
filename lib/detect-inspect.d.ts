import { type IFindPyDeps, type IFindPyInspect, type IFindPyMatch, type IFindPyMissReport, type IFindPyProbe } from './types';
/**
 * 執行 python 取得版本、發行版與架構 (Inspect Python)：
 * 執行成功即代表該路徑可用，執行失敗（如損壞的 venv）回報 usable=false 與 null 欄位
 *
 * @param deps - 注入的環境依賴
 * @param python - python 命中，落空為 null
 * @returns 執行探測結果，無命中為 null
 */
export declare function inspectFindPyPython(deps: IFindPyDeps, python: IFindPyMatch | null): IFindPyInspect | null;
/**
 * 執行 uv 取得版本字串 (Inspect Uv)：回傳 `uv --version` 的完整輸出
 *
 * @param deps - 注入的環境依賴
 * @param uv - uv 命中，落空為 null
 * @returns 版本字串，無命中或執行失敗為 null
 */
export declare function inspectFindPyUv(deps: IFindPyDeps, uv: IFindPyMatch | null): string | null;
/**
 * 建立 python 未找到的結論 (Build Miss Report)：
 * 以探測記錄推論已落空與未執行的策略，未執行原因依策略語意判定
 *
 * @param probed - 完整探測記錄
 * @returns 未找到結論
 */
export declare function buildFindPyMissReport(probed: readonly IFindPyProbe[]): IFindPyMissReport;
