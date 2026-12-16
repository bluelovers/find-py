#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const node_process_1 = tslib_1.__importDefault(require("node:process"));
const detect_1 = require("../lib/detect");
const print_1 = require("../lib/cli/print");
const tty_interactive_1 = require("../lib/cli/tty-interactive");
const yargs_setting_1 = require("../lib/cli/yargs-setting");
async function main() {
    const parsed = (0, yargs_setting_1.parseCliArgs)(node_process_1.default.argv.slice(2));
    const cwd = await (0, tty_interactive_1.resolveFindPyCwd)(parsed);
    const result = await (0, detect_1.detectFindPy)({
        cwd,
        allowSystem: parsed['allow-system'] === true,
        allowExec: parsed['allow-exec'] !== false,
        ignoreEnv: parsed['ignore-env'] === true,
        disableInspect: parsed['disable-inspect'] === true,
    });
    /** 未指定 verbose 時不報告未命中的探測，避免輸出被 miss 項目淹沒 */
    const output = parsed.verbose
        ? result
        : {
            ...result,
            probed: result.probed.filter(probe => probe.found),
        };
    /** JSON 模式僅輸出結果本體，其餘資訊皆不混入標準輸出以免破壞解析 */
    if (parsed.json) {
        console.log(JSON.stringify(output, undefined, 2));
        return;
    }
    (0, print_1.printFindPyResult)(cwd, output);
}
void main();
//# sourceMappingURL=index.js.map