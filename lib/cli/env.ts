import process from 'node:process'

import {
	isCI,
} from 'ci-info'
import {
	envBool2,
} from 'env-bool'

import type {
	IFindPyParsedYargs,
} from './yargs-setting'

declare global
{
	namespace NodeJS
	{
		interface ProcessEnv
		{
			/**
			 * 停用互動詢問 (Disable Interactive)：最高優先，明確設定時
			 * 覆蓋 CLI 與 CI / TTY 判定；真值停用、假值強制可用，
			 * 未設定時依 CI 與標準輸入 TTY 判定可用性
			 */
			FIND_PY_DISABLE_INTERACTIVE?: string
		}
	}
}

/**
 * 讀取布林型環境變數 (Read Boolean Env)：未設定時回傳 undefined，
 * 設定值以 envBool2 解析布林語意（1/true/yes/on 等為真值，其餘為假值）
 *
 * @param value - 環境變數字串 (Env String)
 */
function readFindPyBooleanEnv(value: string | undefined): boolean | undefined
{
	return value === undefined ? undefined : envBool2(value);
}

/**
 * 判定互動詢問是否可用 (Interactive Availability)：
 * FIND_PY_DISABLE_INTERACTIVE 為最高優先——明確設定時直接決定結果，
 * 覆蓋 CLI 與 CI / TTY 的判定；其次 CLI --interactive 明確指定時依其決定；
 * 皆未設定時依 isCI 與標準輸入 TTY 判定，CI 環境無人回應詢問、
 * 標準輸入非 TTY 時不可用
 *
 * @param parsed - yargs 解析結果；interactive 選項明確設定時優先於 CI / TTY 判定
 * @returns interactive 可用為 true
 */
export function isFindPyInteractiveAvailable(parsed?: IFindPyParsedYargs): boolean
{
	const disabled = readFindPyBooleanEnv(process.env.FIND_PY_DISABLE_INTERACTIVE);

	if (disabled !== undefined)
	{
		return !disabled;
	}

	if (parsed?.interactive !== undefined)
	{
		return parsed.interactive;
	}

	return !isCI && Boolean(process.stdin.isTTY);
}
