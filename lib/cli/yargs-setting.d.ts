import yargs, { Argv } from 'yargs';
import { IUnpackYargsSyncPartial, IYargsSync } from '@yarn-tool/types';
import { ITSOmitIndexSignatures } from 'ts-type';
/** 定義 CLI 選項 (CLI Options)：僅本套件自有行為；對外轉發由各子指令承接 `--` 之後的參數 */
export declare function setupToYargs<const T>(yargs: Argv<T>): IYargsSync<yargs.Argv<T & {
    cwd: string;
} & {
    json: boolean;
} & {
    interactive: boolean;
} & {
    yes: boolean;
} & {
    "dry-run": boolean;
} & {
    verbose: boolean;
} & {
    "allow-system": boolean;
} & {
    "allow-exec": boolean;
} & {
    "ignore-env": boolean;
} & {
    "disable-inspect": boolean;
}>>;
type IReturnYargs = ReturnType<typeof setupToYargs>;
/** CLI 解析結果 (Parsed Argv)：自有選項與未知 token `_` */
export type IFindPyParsedYargs = ITSOmitIndexSignatures<IUnpackYargsSyncPartial<IReturnYargs>>;
/**
 * 以 yargs 解析自有選項 (Own Options)；未知 token 與位置參數保留在 `_`
 *
 * @param args - 不含執行檔與指令路徑的參數序列
 * @returns 解析結果
 */
export declare function parseCliArgs(args: readonly string[]): IFindPyParsedYargs;
/**
 * 取得 `--` 之後的轉發參數 (Forwarded Args)：該區段不經 yargs 解析，
 * 供子指令原樣轉發，確保不與本 CLI 的選項互相影響
 *
 * @param parsed - yargs 解析結果
 * @returns `--` 之後的參數序列，未使用 `--` 為空陣列
 */
export declare function getFindPyForwardedArgs(parsed: IFindPyParsedYargs): string[];
export {};
