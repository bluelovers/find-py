import type { IFindPyDeps } from './types';
/** 以執行環境建立預設依賴；策略端只透過合約接觸 process 與 node I/O */
export declare function getDefaultFindPyDeps(): IFindPyDeps;
