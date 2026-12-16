import { type IFindPyMatch, type IFindPyOptions, type IFindPyResult } from './types';
/**
 * 跨環境偵測 python 與 uv，回傳完整結果。
 *
 * @param options - 偵測選項；未給定者沿用執行環境預設值
 * @returns uv、環境變數快照、最佳結果、pip 指令、執行探測、未找到結論、最初發現的 python 路徑與完整探測列表
 */
export declare function detectFindPy(options?: IFindPyOptions): Promise<IFindPyResult>;
/**
 * 僅偵測 python。
 *
 * @param options - 偵測選項；未給定者沿用執行環境預設值
 * @returns 首個命中，全部落空則回傳 null
 */
export declare function detectFindPyPython(options?: IFindPyOptions): Promise<IFindPyMatch | null>;
/**
 * 僅偵測 uv。
 *
 * @param options - 偵測選項；未給定者沿用執行環境預設值
 * @returns 首個命中，全部落空則回傳 null
 */
export declare function detectFindPyUv(options?: IFindPyOptions): Promise<IFindPyMatch | null>;
