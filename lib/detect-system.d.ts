import { type IFindPyProbeRecorder } from './probe';
import { type IFindPyDeps, type IFindPyMatch } from './types';
/**
 * 頂層安裝目錄 (Top-level Install Locations) 偵測：
 * - 起始 cwd 所在磁區：僅於向上搜尋抵達磁區根目錄時探測該磁區，不跨磁區。
 * - 系統磁區：由 home / USERPROFILE 等環境變數與 homedir() 推斷，
 *   僅於啟用 allowSystem 選項時探測。
 *
 * @param deps - 注入的環境依賴
 * @param recorder - 探測記錄器
 * @param reachedRoot - 向上搜尋是否抵達磁區根目錄
 * @param allowSystem - 是否允許偵測系統路徑
 * @returns 首個命中，樣式落空或搜尋不可用則回傳 null
 */
export declare function detectFindPyPythonViaSystem(deps: IFindPyDeps, recorder: IFindPyProbeRecorder, reachedRoot: boolean, allowSystem: boolean): Promise<IFindPyMatch | null>;
