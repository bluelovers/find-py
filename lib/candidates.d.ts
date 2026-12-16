import { EnumFindPyEnvLayout } from './types';
/**
 * 向上搜尋的固定相對樣式 (Fixed Relative Patterns)，依優先順序排列。
 * 只列單層明確路徑，不使用 `**` 等向下的深度展開。
 */
export declare const FIND_PY_SEARCH_PATTERNS: readonly string[];
/** 環境變數 (Environment Variable) 偵測規則：鍵名依優先順序，附對應的路徑布局 (Layout) */
export interface IFindPyEnvRule {
    /** 可用的環境變數鍵，依優先順序 */
    keys: readonly string[];
    /** 該組環境變數值應套用的路徑布局 */
    layout: EnumFindPyEnvLayout;
}
/**
 * 相對於專案根目錄語意的環境變數 (Rooted Env Keys)：
 * 其值代表專案環境目錄（venv），預期位於向上搜尋的專案根之下
 */
export declare const FIND_PY_ENV_ROOTED_KEYS: readonly string[];
/**
 * 環境變數偵測規則表：先命中的規則優先。
 * 明確指定 (WEBUI_PYTHON 等) > 已啟用的 venv > conda > prefix > pyenv。
 */
export declare const FIND_PY_ENV_RULES: readonly IFindPyEnvRule[];
/**
 * 結果快照 (Snapshot) 的環境變數鍵：僅涵蓋與 python 相關者，
 * 偵測規則鍵自動涵蓋，其餘為 python 模組路徑與 uv 的 python 安裝目錄。
 */
export declare const FIND_PY_ENV_KEYS: readonly string[];
/** 最後手段執行的命令名 (Command Name)：所有候選落空時才嘗試 */
export declare const FIND_PY_EXEC_COMMAND = "python";
/**
 * 解析環境變數路徑 (Resolve Env Path)：絕對路徑原樣保留，
 * 相對路徑（如 UV_PROJECT_ENVIRONMENT 的專案相對值）以起始目錄為基準解析
 *
 * @param path - 環境變數值的路徑
 * @param cwd - 偵測起始目錄
 * @returns 可供探測的路徑
 */
export declare function resolveFindPyEnvPath(path: string, cwd: string): string;
/** 環境變數布局對應的候選路徑；同一布局只在此定義一次 (Single Source of Truth) */
export declare function getFindPyEnvLayoutPaths(layout: EnumFindPyEnvLayout, value: string): string[];
/** PATH 目錄下直接存在的 python 可執行檔名，依平台與優先順序 */
export declare function getFindPyPathBinNames(platform: NodeJS.Platform): string[];
/** PATH 目錄下直接存在的 uv 可執行檔名，依平台 */
export declare function getFindPyUvBinNames(platform: NodeJS.Platform): string[];
/** 取得 PATH 環境變數的分隔符，依注入的平台判定而非執行期平台 */
export declare function getFindPyPathDelimiter(platform: NodeJS.Platform): string;
/** 前綴目錄 (Prefix) 布局下的 python 路徑：Windows 位於根目錄，POSIX 位於 bin 底下 */
export declare function getFindPyPrefixPythonPaths(prefix: string, platform: NodeJS.Platform): string[];
/** 判斷路徑是否位於 venv / .venv 目錄下，用於結果的 venv 類標註 */
export declare function isFindPyVenvPath(path: string): boolean;
/**
 * 判斷向上走訪的歷史是否已抵達磁區根目錄：
 * 歷史含根目錄本身，或含其 dirname 不變的目錄即視為抵達。
 */
export declare function isFindPyRootHistory(history: readonly string[], cwd: string, platform: NodeJS.Platform): boolean;
/**
 * 判斷發現路徑是否屬於起始 cwd 的父路徑鏈（cwd 本身與其祖先目錄樹）。
 * 檢查不含檔案系統根目錄，否則同磁區的任意路徑都會被誤判為屬於該鏈。
 */
export declare function isFindPyInCwdChain(path: string, cwd: string, platform: NodeJS.Platform): boolean;
/**
 * 判斷路徑是否位於指定根目錄之下（含根目錄本身）。
 * 用於環境變數指向的專案環境目錄與專案根的落點校驗。
 */
export declare function isFindPyPathInsideRoot(path: string, root: string, platform: NodeJS.Platform): boolean;
/** 以固定樣式比對相對路徑的萬用字元（僅支援單層 `*`，不跨層展開） */
export declare function isFindPyGlobMatch(relativePath: string, pattern: string): boolean;
/** 系統路徑探測單元：一個磁區根目錄與其頂層安裝目錄樣式 */
export interface IFindPySystemProbe {
    /** 探測的磁區根目錄 */
    root: string;
    /** 相對根目錄的固定樣式（含單層 `*`，不跨層展開） */
    patterns: readonly string[];
}
/**
 * 組裝頂層安裝目錄的探測清單：
 * - 起始 cwd 所在磁區：僅於向上搜尋抵達磁區根目錄時納入，不跨磁區。
 * - 系統磁區：由 home / USERPROFILE 等環境變數與 homedir() 推斷，
 *   僅於啟用 allowSystem 選項時納入（可與 cwd 同磁區，以去重保底）。
 */
export declare function getFindPySystemProbes(options: {
    platform: NodeJS.Platform;
    cwd: string;
    homedir: string;
    env: Record<string, string | undefined>;
    reachedRoot: boolean;
    allowSystem: boolean;
}): IFindPySystemProbe[];
/** 目錄與可執行檔名的笛卡尔积 (Cartesian Product)，過濾空目錄項 */
export declare function buildFindPyBinCandidates(dirs: readonly string[], binNames: readonly string[]): string[];
/** 常見的 python 安裝位置：conda 前綴、pyenv 與系統級 conda */
export declare function getFindPyCommonPythonPaths(options: {
    platform: NodeJS.Platform;
    homedir: string;
    env: Record<string, string | undefined>;
}): string[];
/** 常見的 uv 安裝位置：官方安裝器與 cargo 的使用者級目錄 */
export declare function getFindPyCommonUvDirs(homedir: string): string[];
