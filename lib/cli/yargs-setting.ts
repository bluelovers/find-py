import yargs, {
	Argv,
} from 'yargs'

import {
	IUnpackYargsSyncPartial,
	IYargsSync,
} from '@yarn-tool/types'
import {
	ITSOmitIndexSignatures,
} from 'ts-type'

/** 定義 CLI 選項 (CLI Options)：僅本套件自有行為；對外轉發僅由 pip 子指令承接 `--` 之後的參數 */
export function setupToYargs<const T>(yargs: Argv<T>)
{
	const _return = yargs
		.option('cwd', {
			string: true,
			describe: 'Working directory to start detection from',
		})
		.option('json', {
			boolean: true,
			describe: 'Print detection result as JSON; disables interactive prompts',
		})
		.option('interactive', {
			boolean: true,
			describe: 'Force enable or disable interactive prompts',
		})
		.option('yes', {
			boolean: true,
			describe: 'Skip the pip scheme prompt on the uv pip route; use the detected uv pip',
		})
		.option('dry-run', {
			boolean: true,
			describe: 'Print the forwarded command without running it',
		})
		.option('verbose', {
			boolean: true,
			describe: 'Report missed probes; without it only found probes are reported',
		})
		.option('allow-system', {
			boolean: true,
			describe: 'Allow detecting system paths on the system drive derived from home',
		})
		.option('allow-exec', {
			boolean: true,
			default: true,
			describe: 'Allow running python as a last resort',
		})
		.option('ignore-env', {
			boolean: true,
			describe: 'Do not prefer env vars; upward search runs first',
		})
		.option('disable-inspect', {
			boolean: true,
			describe: 'Do not run python/uv to report version, usability and architecture',
		})
	;

	return _return as any as IYargsSync<typeof _return>
}

type IReturnYargs = ReturnType<typeof setupToYargs>;

/** CLI 解析結果 (Parsed Argv)：自有選項與未知 token `_` */
export type IFindPyParsedYargs = ITSOmitIndexSignatures<IUnpackYargsSyncPartial<IReturnYargs>>;

/**
 * 以 yargs 解析自有選項 (Own Options)；未知 token 與位置參數保留在 `_`
 *
 * @param args - 不含執行檔與指令路徑的參數序列
 * @returns 解析結果
 */
export function parseCliArgs(args: readonly string[]): IFindPyParsedYargs
{
	return setupToYargs(
		yargs([...args])
			.parserConfiguration({
				'unknown-options-as-args': true,
				/** `--` 之後的參數收納於 `--`，不經解析，與本 CLI 的選項完全隔離 */
				'populate--': true,
			})
			.help(false)
			.version(false),
	).parseSync()
}

/**
 * 取得 `--` 之後的轉發參數 (Forwarded Args)：該區段不經 yargs 解析，
 * 供 pip 子指令原樣轉發，確保不與本 CLI 的選項互相影響
 *
 * @param parsed - yargs 解析結果
 * @returns `--` 之後的參數序列，未使用 `--` 為空陣列
 */
export function getFindPyForwardedArgs(parsed: IFindPyParsedYargs): string[]
{
	const forwarded = (parsed as unknown as { '--'?: unknown })['--']

	return Array.isArray(forwarded) ? forwarded.map(String) : []
}
