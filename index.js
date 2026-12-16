"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectFindPy = exports.printFindPyResult = void 0;
const tslib_1 = require("tslib");
const detect_1 = require("./lib/detect");
Object.defineProperty(exports, "detectFindPy", { enumerable: true, get: function () { return detect_1.detectFindPy; } });
tslib_1.__exportStar(require("./lib/types"), exports);
var print_1 = require("./lib/cli/print");
Object.defineProperty(exports, "printFindPyResult", { enumerable: true, get: function () { return print_1.printFindPyResult; } });
exports.default = detect_1.detectFindPy;
//# sourceMappingURL=index.js.map