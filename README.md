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
| `--yes` | off | Skip the pip scheme prompt on the uv pip route and the run prompt when both uv and python are detected; the uv scheme is used |
| `--dry-run` | off | Print the forwarded command (`pip` / `run`) without executing it |
| `--ignore-env` | off | Do not prefer env vars; upward search runs first |
| `--allow-system` / `--no-allow-system` | off | Detect top-level installs on the system drive derived from home |
| `--allow-exec` / `--no-allow-exec` | on | Allow running `python` as a last resort |
| `--disable-inspect` | off | Do not run python/uv to report version, usability and architecture |

Environment variable: `FIND_PY_DISABLE_INTERACTIVE=1` overrides all interactive settings (highest priority).

## Forward pip

Run `pip` as a subcommand to forward arguments to the detected pip scheme. Everything after `--` is passed to pip untouched, so CLI options and pip options never collide:

```bash
npx find-py-cli pip -- install requests
ynpx find-py-cli --cwd D:\project pip -- install -r requirements.txt
```

The effective `cwd` and the exact command are printed before running it (spawned without a shell, exit code is propagated):

```text
cwd: D:\sd-forge\extensions\sd-webui-agent-scheduler
$ C:/Users/user/AppData/Local/Microsoft/WinGet/Packages/astral-sh.uv_.../uv.exe pip install requests
```

Scheme selection:

| Detected `pip` | Options | Behaviour |
| --- | --- | --- |
| `uv pip` | `uv pip` + `python -m pip` | interactive: prompt (detected one preselected; `--yes` skips it); non-interactive: run the detected `uv pip` |
| `python -m pip` | `python -m pip` | run directly — a single option is never prompted |
| `null` | every detected uv and python (project / env / system probes, independent of venv) | interactive: prompt; non-interactive: print the options and exit 1 |

## Forward run

Run `run` as a subcommand to execute a command with the detected environment: `uv` runs it as `uv run <argv>`, otherwise it executes as `python <argv>`. Arguments after `run` are forwarded to the command, and everything after `--` is appended untouched, so CLI options and command arguments never collide:

```bash
npx find-py-cli run --with requests scanner.py ./models
ynpx find-py-cli --cwd D:\sd-forge run --with requests scanner.py ./models
```

The effective `cwd` and the exact command are printed before running it (spawned without a shell, exit code is propagated):

```text
cwd: D:\sd-forge
$ C:/Users/user/AppData/Local/Microsoft/WinGet/Packages/astral-sh.uv_.../uv.exe run --with requests scanner.py ./models
```

Scheme selection:

| Detected `uv` / `python` | Options | Behaviour |
| --- | --- | --- |
| both | `uv run` + `python` | interactive: prompt (uv preselected; `--yes` skips it); non-interactive: run `uv run` |
| only `uv` or only `python` | that one | run directly — a single option is never prompted |
| neither | every detected uv and python (project / env / system probes, independent of venv) | interactive: prompt with no preselection — an explicit choice is required; non-interactive: print the options and exit 1 |

## Output

The human-readable report is built from auto-aligned tables (no manual padding) grouped into stable sections — `python`, `uv`, `best`, `pip`, `env`, `system`, plus `miss` (why nothing was found), `warnings` (env paths outside the project root) and `probed` (the probe log), the last three only when relevant. A section whose target does not exist prints a single `(none)` row instead of a block of `null`s, and the python inspect fields are merged into one row:

```text
cwd: D:\sd-forge\extensions\sd-webui-agent-scheduler

python:
  path         D:/sd-forge/.venv/Scripts/python.exe
  source       search
  dir          D:/sd-forge/.venv/Scripts
  root         D:/sd-forge
  venv         true
  outsideCwd   false
  usable       true
  inspect      CPython 3.14.7 (64-bit)

uv:
  path         C:/Users/user/AppData/Local/Microsoft/WinGet/Packages/astral-sh.uv_.../uv.exe
  source       path
  outsideCwd   true
  version      uv 0.13.13 (f213d1e48 2026-12-04 x86_64-pc-windows-msvc)

best:
  path         D:/sd-forge/.venv/Scripts/python.exe
  source       search
  uv           false

pip:
  command      uv pip
  executable   C:/Users/user/AppData/Local/Microsoft/WinGet/Packages/astral-sh.uv_.../uv.exe
  args         pip

env:
  (none)

system:
  platform     win32
  arch         x64
  release      10.0.26300
  cpus         16
  totalMemory  63.3 GB
  freeMemory   26.5 GB

probed (3/3 found):
  HIT search D:/sd-forge/.venv/Scripts/python.exe
  HIT search D:/sd-forge/venv/Scripts/python.exe
  HIT path   C:/Users/user/AppData/Local/Microsoft/WinGet/Packages/astral-sh.uv_.../uv.exe
```

When python cannot be found, a `miss` section reports which strategies were probed and missed and which were not run (and why):

```text
miss:
  missed       search, path, system, common, exec
  notRun.env   unconfigured
```

`VIRTUAL_ENV` / `UV_PROJECT_ENVIRONMENT` are resolved (relative values are resolved against `--cwd`) and reported as warnings when they point outside the project root found by the upward search:

```text
warnings:
  VIRTUAL_ENV=D:/other-project/.venv is outside project root D:/sd-forge
```

For agents and scripts, use `--json` — it returns the full `IFindPyResult` (`python`, `uv`, `best`, `pip`, `system`, `env`, `warnings`, `miss`, `probed`) with exact values (memory in bytes, full paths). `python` and `uv` are nested objects that are `null` when not found, so all related info (path, source, root, venv, inspect/version) is obtained in one access:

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
  },
  "warnings": []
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

console.log(result.python?.path, result.uv?.version, result.best, result.pip, result.warnings)
```

Detection order: env vars (`WEBUI_PYTHON` / `PYTHON` / `UV_PYTHON`, `VIRTUAL_ENV`, `UV_PROJECT_ENVIRONMENT`, conda, `PYTHONHOME`, `pyenv`) → upward search (`python_embeded` and the `python_embedded` spelling used by some builds, `.venv`, `venv`) → PATH → top-level install locations → common locations → last-resort execution of `python` (`where` / `which` are never used).

## License

ISC
