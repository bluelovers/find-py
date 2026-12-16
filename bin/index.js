#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const node_process_1 = tslib_1.__importDefault(require("node:process"));
const types_1 = require("../lib/types");
const detect_1 = require("../lib/detect");
const print_1 = require("../lib/cli/print");
const pip_1 = require("../lib/cli/pip");
const run_1 = require("../lib/cli/run");
const tty_interactive_1 = require("../lib/cli/tty-interactive");
const yargs_setting_1 = require("../lib/cli/yargs-setting");
/**
 * 轉發子指令 (Forward Subcommand)：解析方案後轉發位置令牌與 `--` 參數；
 * 無可用方案以 exit 1 結束，否則以子行程結束碼結束
 *
 * @param cwd - 生效的工作目錄
 * @param parsed - yargs 解析結果
 * @param result - 偵測結果
 * @param resolveOption - 方案解析器：回傳 null 代表無可用方案
 * @param forward - 指令轉發器：回傳子行程結束碼
 */
async function forwardFindPySubcommand(cwd, parsed, result, resolveOption, forward) {
    const option = await resolveOption(parsed, result);
    /** 無可用方案時以 exit 1 結束 */
    if (!option) {
        node_process_1.default.exit(1);
    }
    /** 未使用 `--` 時以位置令牌接手，兩者一併轉發 */
    const args = [
        ...parsed._.slice(1).map(String),
        ...(0, yargs_setting_1.getFindPyForwardedArgs)(parsed),
    ];
    node_process_1.default.exit(await forward(cwd, option, args, parsed));
}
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
    const cmd = parsed._[0];
    /** pip 子指令：轉發參數予偵測到的 pip 方案，不輸出偵測報告 */
    if (cmd === types_1.EnumFindPySchemeName.Pip) {
        await forwardFindPySubcommand(cwd, parsed, result, pip_1.resolveFindPyPipOption, pip_1.forwardFindPyPip);
        return;
    }
    /** run 子指令：轉發參數予偵測到的 uv / python 執行，不輸出偵測報告 */
    else if (cmd === types_1.EnumFindPySchemeName.Run) {
        await forwardFindPySubcommand(cwd, parsed, result, run_1.resolveFindPyRunOption, run_1.forwardFindPyRun);
        return;
    }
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