"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.printFindPyResult = printFindPyResult;
const tslib_1 = require("tslib");
const table_1 = require("@yarn-tool/table");
const cli_table3_1 = tslib_1.__importDefault(require("cli-table3"));
const format_1 = require("../format");
/** 資料列的縮排 (Row Indent)：僅為左側留白，欄位對齊交由表格自動計算 */
const FIND_PY_ROW_INDENT = 2;
/**
 * 建立無邊框表格 (Create Borderless Table)：
 * 表格左側留白歸零，使區段標題貼齊左緣；
 * 資料列的縮排與欄寬分由儲存格樣式、內容自動計算，無需手動對齊
 */
function createFindPyTable() {
    return (0, table_1.applyStyleBorderless)(new cli_table3_1.default({
        style: {
            ['padding-left']: 0,
            ['padding-right']: 2,
        },
    }));
}
/**
 * 推入區段標題列 (Push Section Header)：跨欄佔滿整列，作為該區段的標頭
 *
 * @param table - 目標表格
 * @param title - 區段標題
 */
function pushFindPySection(table, title) {
    table.push([{
            content: `${title}:`,
            colSpan: 2,
        }]);
}
/** 推入空白分隔列 (Push Spacer)：區段之間留一行空行，維持閱讀節奏 */
function pushFindPySpacer(table) {
    table.push(['', '']);
}
/**
 * 推入鍵值列 (Push Row)：鍵名縮排對齊，null 與 undefined 顯示為 null，
 * 保留字面語意供 agent 解析
 *
 * @param table - 目標表格
 * @param key - 鍵名
 * @param value - 值
 */
function pushFindPyRow(table, key, value) {
    const text = value === null || value === undefined ? 'null' : String(value);
    table.push([
        {
            content: key,
            style: {
                ['padding-left']: FIND_PY_ROW_INDENT,
            },
        },
        text,
    ]);
}
/**
 * 輸出去雜訊 (Trim Table Output)：表格會將儲存格補滿欄寬，
 * 移除每列尾端的填充空白；行首縮排與欄位間對齊不受影響
 *
 * @param text - 表格字串
 * @returns 尾端空白已移除的字串
 */
function trimFindPyTableOutput(text) {
    return text
        .split('\n')
        .map(line => line.replace(/\s+$/, ''))
        .join('\n');
}
/**
 * 人類可讀的結構化輸出 (Structured Human-readable Output)：
 * 以固定區段與自動對齊的表格呈現，無 ANSI 裝飾，人可讀、agent 亦可逐列解析
 *
 * @param cwd - 生效的搜尋起始目錄
 * @param result - 偵測結果（可能已依 verbose 過濾探測列表）
 */
function printFindPyResult(cwd, result) {
    console.log(`cwd: ${cwd}`);
    const python = result.python;
    const inspect = python === null || python === void 0 ? void 0 : python.inspect;
    const uv = result.uv;
    const envEntries = Object.entries(result.env).filter(([, value]) => value !== undefined);
    const sections = [
        /** 整體不存在時以單一 (none) 呈現，避免整片連動為 null 的雜訊 */
        ['python', python
                ? [
                    ['path', python.path],
                    ['source', python.source],
                    ['dir', python.dir],
                    ['root', python.root],
                    ['venv', python.venv],
                    ['outsideCwd', python.outsideCwd],
                    ['usable', inspect ? inspect.usable : null],
                    ['inspect', inspect ? `${inspect.implementation} ${inspect.version} (${inspect.bits}-bit)` : null],
                ]
                : [['(none)', '']]],
        ['uv', uv
                ? [
                    ['path', uv.path],
                    ['source', uv.source],
                    ['outsideCwd', uv.outsideCwd],
                    ['version', uv.version],
                ]
                : [['(none)', '']]],
        ['best', result.best
                ? [
                    ['path', result.best.path],
                    ['source', result.best.source],
                    ['uv', result.best.uv],
                ]
                : [['(none)', '']]],
        ['pip', result.pip
                ? [
                    ['command', (0, format_1.formatFindPyPip)(result.pip)],
                    ['executable', result.pip.executable],
                    ['args', result.pip.args.join(' ')],
                ]
                : [['(none)', '']]],
        ['env', envEntries.length === 0
                ? [['(none)', '']]
                : envEntries.map(([key, value]) => [key, value])],
        ['system', [
                ['platform', result.system.platform],
                ['arch', result.system.arch],
                ['release', result.system.release],
                ['cpus', result.system.cpus],
                ['totalMemory', formatFindPyMemory(result.system.totalMemory)],
                ['freeMemory', formatFindPyMemory(result.system.freeMemory)],
            ]],
    ];
    /** 未找到結論僅於 python 落空時收錄，避免找到時的雜訊 */
    if (result.miss) {
        sections.push(['miss', [
                ['missed', result.miss.missed.join(', ') || 'none'],
                ...result.miss.notRun.map(skip => [`notRun.${skip.source}`, skip.reason]),
            ]]);
    }
    const table = createFindPyTable();
    for (const [index, [title, rows]] of sections.entries()) {
        if (index > 0) {
            pushFindPySpacer(table);
        }
        pushFindPySection(table, title);
        for (const [key, value] of rows) {
            pushFindPyRow(table, key, value);
        }
    }
    console.log('');
    console.log(trimFindPyTableOutput(table.toString()));
    /** 落點警告僅於存在時印出，維持無異常時的輸出精簡 */
    if (result.warnings.length > 0) {
        const warnings = createFindPyTable();
        warnings.push([{
                content: 'warnings:',
            }]);
        for (const warning of result.warnings) {
            warnings.push([{
                    content: warning,
                    style: {
                        ['padding-left']: FIND_PY_ROW_INDENT,
                    },
                }]);
        }
        console.log('');
        console.log(trimFindPyTableOutput(warnings.toString()));
    }
    const foundCount = result.probed.filter(probe => probe.found).length;
    const probed = createFindPyTable();
    probed.push([{
            content: `probed (${foundCount}/${result.probed.length} found):`,
            colSpan: 3,
        }]);
    for (const probe of result.probed) {
        probed.push([
            {
                content: probe.found ? 'HIT' : 'miss',
                style: {
                    ['padding-left']: FIND_PY_ROW_INDENT,
                },
            },
            probe.source,
            probe.path,
        ]);
    }
    console.log('');
    console.log(trimFindPyTableOutput(probed.toString()));
}
/**
 * 記憶體的可讀格式 (Readable Memory)：以一般認知的 GB 呈現，
 * 精確位元組僅保留於 JSON 輸出
 *
 * @param bytes - 記憶體位元組數
 * @returns GB 字串
 */
function formatFindPyMemory(bytes) {
    return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}
//# sourceMappingURL=print.js.map