import { type IFindPyProbeRecorder } from './probe';
import { type IFindPyDeps, type IFindPyMatch } from './types';
/** 向上搜尋的結果：命中與否，以及走訪是否抵達磁區根目錄（供頂層安裝目錄偵測 gating） */
export interface IFindPySearchOutcome {
    /** 命中的結果；未命中或搜尋不可用為 null */
    match: IFindPyMatch | null;
    /** 向上走訪是否抵達磁區根目錄 */
    reachedRoot: boolean;
}
/**
 * 由固定相對樣式 (Fixed Relative Patterns) 向上搜尋 python：
 * 起始目錄先查，再逐層走向檔案系統根目錄，深度有界且不展開 `**`。
 *
 * @param deps - 注入的環境依賴
 * @param recorder - 探測記錄器
 * @returns 命中結果與是否抵達磁區根目錄
 */
export declare function detectFindPyPythonViaSearch(deps: IFindPyDeps, recorder: IFindPyProbeRecorder): Promise<IFindPySearchOutcome>;
/** 由 PATH 環境變數的目錄清單偵測 python：只檢查目錄本身，不向上推測 */
export declare function detectFindPyPythonViaPath(deps: IFindPyDeps, recorder: IFindPyProbeRecorder): IFindPyMatch | null;
/** 由 PATH 環境變數的目錄清單偵測 uv，機制與 python 掃描共用 */
export declare function detectFindPyUvViaPath(deps: IFindPyDeps, recorder: IFindPyProbeRecorder): IFindPyMatch | null;
/** 由常見安裝位置 (Common Install Locations) 偵測 python，涵蓋未加入 PATH 的安裝 */
export declare function detectFindPyPythonViaCommon(deps: IFindPyDeps, recorder: IFindPyProbeRecorder): IFindPyMatch | null;
/** 由常見安裝位置偵測 uv：官方安裝器與 cargo 的使用者級目錄 */
export declare function detectFindPyUvViaCommon(deps: IFindPyDeps, recorder: IFindPyProbeRecorder): IFindPyMatch | null;
