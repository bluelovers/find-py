import type { IFindPyParsedYargs } from './yargs-setting';
/**
 * 決定搜尋起始目錄 (Resolve Cwd)：--cwd 明確指定時直接沿用；
 * 未指定且互動可用時詢問是否輸入，不輸入（含取消、否與空白）
 * 則從目前路徑開始搜尋；非互動環境不詢問以免阻塞 CI
 *
 * @param parsed - yargs 解析結果；cwd、json 與 interactive 皆取自於此
 * @returns 生效的搜尋起始目錄
 */
export declare function resolveFindPyCwd(parsed: IFindPyParsedYargs): Promise<string>;
