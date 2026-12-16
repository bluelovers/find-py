"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.snapshotFindPySystem = snapshotFindPySystem;
const node_os_1 = require("node:os");
/**
 * 取得系統資訊快照 (Snapshot System Info)：
 * 回報執行偵測的主機平台、架構、CPU 與記憶體（含 RAM 總量與可用量）
 *
 * @returns 系統資訊快照
 */
function snapshotFindPySystem() {
    return {
        platform: (0, node_os_1.platform)(),
        arch: (0, node_os_1.arch)(),
        release: (0, node_os_1.release)(),
        cpus: (0, node_os_1.cpus)().length,
        totalMemory: (0, node_os_1.totalmem)(),
        freeMemory: (0, node_os_1.freemem)(),
    };
}
//# sourceMappingURL=system-info.js.map