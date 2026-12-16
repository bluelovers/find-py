import type { IFindPyParsedYargs } from './yargs-setting';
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
export declare function forwardFindPyCommand(cwd: string, executable: string, args: readonly string[], subject: string, parsed: IFindPyParsedYargs): Promise<number>;
