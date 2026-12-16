/** 偵測來源標籤：記錄該筆結果由哪個策略 (Strategy) 找到 */
export declare enum EnumFindPySource {
    /** 由環境變數 (Environment Variable) 直接指定或推導而來 */
    Env = "env",
    /** 由起始目錄向上的固定樣式搜尋 (Upward Search) 找到 */
    Search = "search",
    /** 由 PATH 環境變數逐項比對可執行檔名找到 */
    Path = "path",
    /** 由常見安裝位置 (Common Install Locations) 找到 */
    Common = "common",
    /** 由磁區根目錄的頂層安裝目錄 (Top-level Install Locations) 找到 */
    System = "system",
    /** 由最後手段：執行 python 自身解析 (Last-resort Execution) 找到 */
    Exec = "exec"
}
/** 環境變數 (Environment Variable) 值的路徑布局 (Layout)：決定如何由值推導候選路徑 */
export declare enum EnumFindPyEnvLayout {
    /** 值本身即為可執行檔路徑 */
    File = "file",
    /** 值為含 python 的目錄（venv、conda、prefix 布局） */
    EnvDir = "env-dir",
    /** 值為 pyenv 根目錄，python 位於 shims 底下 */
    Shim = "shim"
}
/** 單筆探測記錄：被檢查的候選路徑與其存在性結果 */
export interface IFindPyProbe {
    /** 被探測的候選路徑 */
    path: string;
    /** 探測所屬策略 */
    source: EnumFindPySource;
    /** 路徑是否存在 */
    found: boolean;
}
/** 偵測命中的單一結果 */
export interface IFindPyMatch {
    /** 命中的可執行檔路徑 */
    path: string;
    /** 命中所屬策略 */
    source: EnumFindPySource;
    /** 可執行檔所在目錄 */
    dir: string | null;
    /** 發現根目錄：向上搜尋為命中層（專案根）、目錄布局環境變數為其值；其餘策略為 null */
    root: string | null;
    /** 是否屬於 venv 類（venv / .venv 目錄或 VIRTUAL_ENV 指向） */
    venv: boolean;
    /** 發現路徑是否不在起始 cwd 本身與其祖先目錄鏈上 */
    outsideCwd: boolean;
}
/** python 偵測結果 (Python Info)：不存在時整個欄位為 null，其餘資訊連動缺落 */
export interface IFindPyPythonInfo {
    /** 可執行檔路徑 */
    path: string;
    /** 發現來源 */
    source: EnumFindPySource;
    /** 可執行檔所在目錄 */
    dir: string | null;
    /** 發現根目錄：向上搜尋為命中層（專案根）、目錄布局環境變數為其值；其餘策略為 null */
    root: string | null;
    /** 是否屬於 venv 類（venv / .venv 目錄或 VIRTUAL_ENV 指向） */
    venv: boolean;
    /** 發現路徑是否不在起始 cwd 本身與其祖先目錄鏈上 */
    outsideCwd: boolean;
    /** 執行探測：版本、發行版、架構與可用性；停用 inspect 時為 null */
    inspect: IFindPyInspect | null;
}
/** uv 偵測結果 (Uv Info)：不存在時整個欄位為 null，其餘資訊連動缺落 */
export interface IFindPyUvInfo {
    /** 可執行檔路徑 */
    path: string;
    /** 發現來源 */
    source: EnumFindPySource;
    /** 發現路徑是否不在起始 cwd 本身與其祖先目錄鏈上 */
    outsideCwd: boolean;
    /** `uv --version` 的完整回報（如 uv 0.6.17）；停用 inspect 時為 null */
    version: string | null;
}
/** 系統資訊快照 (System Info)：執行偵測的主機環境，供結果判讀 */
export interface IFindPySystemInfo {
    /** 作業系統平台（如 win32） */
    platform: NodeJS.Platform;
    /** 架構（如 x64） */
    arch: string;
    /** 作業系統發行版本（如 10.0.26100） */
    release: string;
    /** CPU 核心數 */
    cpus: number;
    /** 實體記憶體總量（位元組）(RAM) */
    totalMemory: number;
    /** 目前可用記憶體（位元組） */
    freeMemory: number;
}
/** 最佳結果 (Best Match)：由 python 與 uv 命中中依優先序選出的單一結果 */
export interface IFindPyBestMatch {
    /** 命中的可執行檔路徑 */
    path: string;
    /** 命中所屬策略 */
    source: EnumFindPySource;
    /** 命中是否為 uv 執行檔；false 代表 python */
    uv: boolean;
}
/** 最佳 pip 指令的形式 (Pip Kind)：uv pip 或傳統的 python -m pip */
export declare enum EnumFindPyPipKind {
    /** uv pip：由 uv 代為呼叫 pip */
    Uv = "uv",
    /** 傳統形式：python -m pip */
    Module = "module"
}
/** 最佳 pip 指令 (Best Pip Match)：依發現環境選出的 pip 執行方式 */
export interface IFindPyPipMatch {
    /** 指令形式 */
    kind: EnumFindPyPipKind;
    /** 執行 pip 的可執行檔：uv pip 為 uv 路徑，否則為 python 路徑 */
    executable: string;
    /** 搭配的參數：['pip'] 或 ['-m', 'pip'] */
    args: readonly string[];
}
/** run 子指令的執行形式 (Run Kind)：uv run 或直接以 python 執行 */
export declare enum EnumFindPyRunKind {
    /** uv run：由 uv 代為執行指令 */
    Uv = "uv",
    /** 直接以 python 執行參數 */
    Python = "python"
}
/** run 執行方案 (Run Match)：run 子指令採用的執行方式與可執行檔 */
export interface IFindPyRunMatch {
    /** 執行形式 */
    kind: EnumFindPyRunKind;
    /** 執行的可執行檔：uv run 為 uv 路徑，否則為 python 路徑 */
    executable: string;
}
/** 方案名稱 (Scheme Name)：方案詢問與錯誤訊息中的顯示主體 */
export declare enum EnumFindPySchemeName {
    /** pip 子指令 */
    Pip = "pip",
    /** run 子指令 */
    Run = "run"
}
/** python 執行探測 (Python Inspect)：由實際執行取得的版本、發行版、架構與可用性 */
export interface IFindPyInspect {
    /** python 是否可成功執行；false 代表路徑存在但執行失敗（如損壞的 venv） */
    usable: boolean;
    /** 版本（如 3.12.4），執行失敗為 null */
    version: string | null;
    /** 發行版實作（如 CPython / PyPy），執行失敗為 null */
    implementation: string | null;
    /** 架構位元組（如 64），執行失敗為 null */
    bits: number | null;
}
/** 策略未執行的原因 (Skip Reason) */
export declare enum EnumFindPySkipReason {
    /** 選項停用而未執行 (Disabled by option) */
    Disabled = "disabled",
    /** 該來源無設定 (Unconfigured) */
    Unconfigured = "unconfigured",
    /** 依賴不可用（搜尋或 PATH 落空等）(Unavailable) */
    Unavailable = "unavailable"
}
/** 未執行的策略與其原因 (Skip Entry) */
export interface IFindPyMissSkip {
    /** 未執行的策略 */
    source: EnumFindPySource;
    /** 未執行的原因 */
    reason: EnumFindPySkipReason;
}
/** python 未找到的結論 (Miss Report)：區分已探測落空與未執行的策略 */
export interface IFindPyMissReport {
    /** 已探測且落空的策略 */
    missed: EnumFindPySource[];
    /** 未執行的策略及其原因 */
    notRun: IFindPyMissSkip[];
}
/** 向上搜尋的回傳結果：命中樣式、命中目錄與走訪過的目錄 */
export interface IFindPySearchResult {
    /** 命中的相對路徑樣式 (Relative Pattern) */
    value: string[];
    /** 命中發生的目錄 */
    cwd: string;
    /** 由起始目錄向上走訪過的目錄序列 */
    history: string[];
}
/** 偵測依賴注入 (Dependency Injection) 合約：策略不直接讀取全域環境 */
export interface IFindPyDeps {
    /** 環境變數來源 */
    env: Record<string, string | undefined>;
    /** 平台標記，決定可執行檔名與 PATH 分隔符 */
    platform: NodeJS.Platform;
    /** 探測起始目錄 */
    cwd: string;
    /** 使用者家目錄 (Home Directory)，用於常見安裝位置 */
    homedir: string;
    /** 檔案存在性檢查 */
    exists(path: string): boolean;
    /** 固定相對樣式的向上搜尋；回傳 null 表示搜尋不可用 */
    search(patterns: readonly string[], cwd: string): Promise<IFindPySearchResult | null>;
    /** 最後手段：執行 python 解析自身路徑；失敗回傳 null */
    execPython(): string | null;
    /** 執行指定可執行檔並回傳標準輸出；啟動失敗、結束碼非 0 或無輸出回傳 null */
    execCommand(file: string, args: readonly string[]): string | null;
}
/** 偵測選項：僅覆寫給定欄位，未給定者沿用執行環境預設值 */
export interface IFindPyOptions extends Partial<IFindPyDeps> {
    /** 是否允許在所有候選都落空時執行 python 作為最後手段，預設啟用 */
    allowExec?: boolean;
    /**
     * 是否允許偵測系統路徑：系統磁區由 home / USERPROFILE 等環境變數與 homedir() 推斷，
     * 預設停用（僅偵測起始 cwd 所在磁區的頂層安裝目錄）
     */
    allowSystem?: boolean;
    /**
     * 是否忽略環境變數的首選地位 (Ignore Env)：啟用時向上搜尋優先於環境變數，
     * 環境變數仍會被探測但排在其後；預設停用（環境變數為首選）
     */
    ignoreEnv?: boolean;
    /**
     * 是否停用執行探測 (Disable Inspect)：啟用時不執行 python / uv 取得版本、可用性與架構；
     * 預設停用（未停用則執行並報告）
     */
    disableInspect?: boolean;
}
/** 偵測總結果：涵蓋 uv、環境變數、最初發現的 python 路徑與完整探測列表 */
export interface IFindPyResult {
    /** python 偵測結果；未找到為 null（路徑、來源、根目錄、venv、執行探測連動缺落） */
    python: IFindPyPythonInfo | null;
    /** uv 偵測結果；未找到為 null（路徑、來源與版本連動缺落） */
    uv: IFindPyUvInfo | null;
    /** 偵測過程中讀取的環境變數快照 (Environment Snapshot) */
    env: Record<string, string | undefined>;
    /** 環境變數落點警告：專案環境目錄（VIRTUAL_ENV / UV_PROJECT_ENVIRONMENT）位於專案根之外；無需警告為空 */
    warnings: string[];
    /** 系統資訊快照 (System Info)：平台、架構、CPU 與記憶體 */
    system: IFindPySystemInfo;
    /** 最佳結果：依優先序（ignore-env 影響 env 與向上搜尋的先後）自 python 與 uv 命中中選出；全落空為 null */
    best: IFindPyBestMatch | null;
    /** 最佳 pip 指令：發現環境為 venv 且 uv 存在時為 uv pip，否則為傳統 -m pip；無 python 時為 null */
    pip: IFindPyPipMatch | null;
    /** python 未找到時的結論：已探測落空與未執行的策略；找到 python 時為 null */
    miss: IFindPyMissReport | null;
    /** 探測到的列表：所有被檢查過的候選路徑與結果 */
    probed: IFindPyProbe[];
}
