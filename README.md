# find-py-cli

Cross-environment Python / UV detection for Node.js: finds the interpreter, uv, the best match, the right pip command, system info (including RAM) and a full probe log — with both a human-readable CLI report and a machine-friendly `--json` mode.

## Installation

```bash
# Using yarn
yarn add find-py-cli

# Using yarn-tool
yarn-tool add find-py-cli
# yt is an alias for yarn-tool
yt add find-py-cli

# Using pnpm
pnpm add find-py-cli

# Using npm
npm install find-py-cli
```

## Run (recommended)

Prefer one-off runners so nothing is installed into your project:

```bash
# pnpm
pnpm dlx find-py-cli

# ynpx
ynpx find-py-cli

# npx
npx find-py-cli
```

With options:

```bash
pnpm dlx find-py-cli --cwd D:\sd-forge\extensions\sd-webui-agent-scheduler --json
ynpx find-py-cli --cwd /path/to/project --verbose
```

Local development (from this repository):

```bash
node --run bin:self:ts -- --cwd <path>
```

## CLI options

| Option | Default | Description |
| --- | --- | --- |
| `--cwd <path>` | current directory | Directory to start detection from; prompts interactively when omitted |
| `--json` | off | Print the result as pure JSON (disables interactive prompts) |
| `--verbose` | off | Report missed probes; without it only found probes are reported |
| `--interactive` / `--no-interactive` | auto | Force enable/disable the interactive prompt (auto: CI and non-TTY are non-interactive) |
| `--ignore-env` | off | Do not prefer env vars; upward search runs first |
| `--allow-system` / `--no-allow-system` | off | Detect top-level installs on the system drive derived from home |
| `--allow-exec` / `--no-allow-exec` | on | Allow running `python` as a last resort |
| `--disable-inspect` | off | Do not run python/uv to report version, usability and architecture |

Environment variable: `FIND_PY_DISABLE_INTERACTIVE=1` overrides all interactive settings (highest priority).

## Output

Human-readable report is grouped into stable sections — `system` (platform, arch, CPU, RAM), `python` (path, source, root, venv, inspect), `uv`, `best`, `pip`, `env`, `miss` (why nothing was found) and `probed` (probe log):

```text
cwd: D:\sd-forge\extensions\sd-webui-agent-scheduler

system:
  platform       win32
  arch           x64
  release        10.0.26300
  cpus           16
  totalMemory    63.3 GB
  freeMemory     24.4 GB

python:
  path           D:/sd-forge/.venv/Scripts/python.exe
  source         search
  dir            D:/sd-forge/.venv/Scripts
  root           D:/sd-forge
  venv           true
  outsideCwd     false
  usable         true
  version        3.14.7
  implementation CPython
  bits           64
...
```

For agents and scripts, use `--json` — it returns the full `IFindPyResult` (`python`, `uv`, `best`, `pip`, `system`, `env`, `miss`, `probed`) with exact values (memory in bytes, full paths). `python` and `uv` are nested objects that are `null` when not found, so all related info (path, source, root, venv, inspect/version) is obtained in one access:

```jsonc
{
  "python": {
    "path": "D:/sd-forge/.venv/Scripts/python.exe",
    "source": "search",
    "dir": "D:/sd-forge/.venv/Scripts",
    "root": "D:/sd-forge",
    "venv": true,
    "outsideCwd": false,
    "inspect": { "usable": true, "version": "3.14.7", "implementation": "CPython", "bits": 64 }
  },
  "uv": {
    "path": "C:/.../uv.exe",
    "source": "path",
    "outsideCwd": true,
    "version": "uv 0.13.13 (...)"
  }
  // ...
}
```

## Library usage

```ts
import { detectFindPy } from 'find-py-cli'

const result = await detectFindPy({
	cwd: process.cwd(),
	// allowSystem, allowExec, ignoreEnv, disableInspect ...
})

console.log(result.python?.path, result.uv?.version, result.best, result.pip)
```

Detection order: env vars → upward search → PATH → top-level install locations → common locations → last-resort execution (`where` / `which` are never used).

## License

ISC
