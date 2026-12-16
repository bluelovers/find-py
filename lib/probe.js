"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createFindPyProbeRecorder = createFindPyProbeRecorder;
exports.probeFindPyFirstPath = probeFindPyFirstPath;
/** 由存在性檢查建立探測記錄器，策略端只透過它探測以保證列表完整 */
function createFindPyProbeRecorder(exists) {
    const probed = [];
    function record(path, source, found) {
        probed.push({
            path,
            source,
            found,
        });
        return found;
    }
    function probe(path, source) {
        return record(path, source, exists(path));
    }
    return {
        probed,
        probe,
        record,
    };
}
/**
 * 依序探測候選路徑並回傳第一個存在的路徑 (First Match)；
 * 未命中前持續記錄，維持完整探測列表。
 */
function probeFindPyFirstPath(recorder, paths, source) {
    for (const path of paths) {
        if (recorder.probe(path, source)) {
            return path;
        }
    }
    return null;
}
//# sourceMappingURL=probe.js.map