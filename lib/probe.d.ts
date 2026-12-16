import { EnumFindPySource, type IFindPyProbe } from './types';
/** 探測記錄器 (Probe Recorder) 合約：存在性檢查與記錄共用單一入口 */
export interface IFindPyProbeRecorder {
    /** 已記錄的探測列表 */
    readonly probed: IFindPyProbe[];
    /** 檢查路徑是否存在並記錄結果 */
    probe(path: string, source: EnumFindPySource): boolean;
    /** 記錄已知結果（例如搜尋走訪的推論），回傳 found */
    record(path: string, source: EnumFindPySource, found: boolean): boolean;
}
/** 由存在性檢查建立探測記錄器，策略端只透過它探測以保證列表完整 */
export declare function createFindPyProbeRecorder(exists: (path: string) => boolean): IFindPyProbeRecorder;
/**
 * 依序探測候選路徑並回傳第一個存在的路徑 (First Match)；
 * 未命中前持續記錄，維持完整探測列表。
 */
export declare function probeFindPyFirstPath(recorder: IFindPyProbeRecorder, paths: readonly string[], source: EnumFindPySource): string | null;
