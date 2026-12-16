import { EnumFindPySchemeName } from '../types';
import type { IFindPyParsedYargs } from './yargs-setting';
/** 可選方案 (Selectable Option)：以執行檔顯示與啟動的方案共通形狀 */
export interface IFindPySelectOption {
    /** 執行的可執行檔 */
    executable: string;
}
/** 方案識別 (Select Scheme)：名稱供訊息顯示，format 供方案標籤 */
export interface IFindPySelectScheme<T extends IFindPySelectOption> {
    /** 方案名稱：詢問、清單與錯誤訊息的顯示主體 */
    name: EnumFindPySchemeName;
    /** 方案顯示標籤 */
    format: (option: T) => string;
}
/**
 * 是否可詢問方案 (Prompt Available)：JSON 模式為機器輸出不混入詢問，
 * 其餘依互動可用性判定
 *
 * @param parsed - yargs 解析結果
 * @returns 是否可顯示互動詢問
 */
export declare function isFindPyPromptAvailable(parsed: IFindPyParsedYargs): boolean;
/**
 * 詢問方案 (Prompt Option)：以互動選單列出方案；
 * 未給定 initial 時不設預選，必須由使用者明確選擇，取消回傳 null
 *
 * @param scheme - 方案識別
 * @param options - 可選的方案清單
 * @param initial - 預選方案；省略表示不使用預設值
 * @returns 使用者選取的方案；取消（Ctrl+C）為 null
 */
export declare function promptFindPySelectOption<T extends IFindPySelectOption>(scheme: IFindPySelectScheme<T>, options: readonly T[], initial?: T): Promise<T | null>;
/**
 * 報告無可用方案 (Report Missing Option)：印出錯誤，
 * 交由呼叫端以 exit 1 結束
 *
 * @param name - 方案名稱
 */
export declare function reportFindPySelectMissing(name: EnumFindPySchemeName): void;
/**
 * 報告方案未偵測且無法互動 (Report Unavailable Option)：列出全部方案與錯誤，
 * 交由呼叫端以 exit 1 結束
 *
 * @param scheme - 方案識別
 * @param options - 可選的方案清單
 */
export declare function reportFindPySelectUnavailable<T extends IFindPySelectOption>(scheme: IFindPySelectScheme<T>, options: readonly T[]): void;
/**
 * 決定方案 (Decide Option)：方案僅一項時直接採用不詢問；
 * `--yes` 與非互動環境直接採用首選，其餘交由互動選單詢問
 *
 * @param scheme - 方案識別
 * @param parsed - yargs 解析結果；yes 決定是否跳過詢問
 * @param options - 可選的方案清單，至少一項
 * @param preferred - 首選方案
 * @returns 直接採用或使用者選取的方案；取消（Ctrl+C）為 null
 */
export declare function decideFindPySelectOption<T extends IFindPySelectOption>(scheme: IFindPySelectScheme<T>, parsed: IFindPyParsedYargs, options: readonly T[], preferred: T): Promise<T | null>;
