import type { IFindPySystemInfo } from './types';
/**
 * 取得系統資訊快照 (Snapshot System Info)：
 * 回報執行偵測的主機平台、架構、CPU 與記憶體（含 RAM 總量與可用量）
 *
 * @returns 系統資訊快照
 */
export declare function snapshotFindPySystem(): IFindPySystemInfo;
