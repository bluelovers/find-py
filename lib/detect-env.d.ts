import { type IFindPyProbeRecorder } from './probe';
import { type IFindPyDeps, type IFindPyMatch } from './types';
/**
 * 由環境變數 (Environment Variable) 偵測 python：明確設定優先於檔案系統推測，
 * 因為環境變數代表使用者或啟動腳本的刻意選擇。
 *
 * @param deps - 注入的環境依賴
 * @param recorder - 探測記錄器
 * @returns 首個命中，全部落空則回傳 null
 */
export declare function detectFindPyPythonViaEnv(deps: IFindPyDeps, recorder: IFindPyProbeRecorder): IFindPyMatch | null;
/**
 * 建立環境變數快照 (Environment Snapshot) 供結果回報；
 * 鍵集合由候選模組單一維護，偵測用鍵自動涵蓋。
 *
 * @param env - 環境變數來源
 * @returns 鍵存在與否皆明確記錄的快照
 */
export declare function snapshotFindPyEnv(env: Record<string, string | undefined>): Record<string, string | undefined>;
/**
 * 建立專案環境變數的落點警告 (Build Env Warnings)：
 * VIRTUAL_ENV / UV_PROJECT_ENVIRONMENT 代表專案環境目錄，
 * 其值落在向上搜尋的專案根之外即代表環境變數可能已過期或屬於其他專案。
 * 未能確定專案根（向上搜尋未命中）時無法判定，不產生警告。
 *
 * @param env - 環境變數來源
 * @param projectRoot - 向上搜尋命中的專案根目錄；未命中為 null
 * @param cwd - 偵測起始目錄，供相對路徑解析
 * @param platform - 注入的平台，供路徑正規化
 * @returns 警告字串列表；無需警告時為空
 */
export declare function buildFindPyEnvWarnings(env: Record<string, string | undefined>, projectRoot: string | null, cwd: string, platform: NodeJS.Platform): string[];
