# Pi Extensions

A collection of extensions for the [Pi coding agent](https://www.npmjs.com/package/@earendil-works/pi-coding-agent).

The repository is structured so each extension can live independently under `extensions/<name>/`.

## Extensions

| Extension | Tool | Description |
|---|---|---|
| [`batch-tools`](./extensions/batch-tools/index.ts) | `batch_tools` | Runs multiple built-in Pi tool operations through one tool call. |

## Requirements

- Pi coding agent `0.79.1` or newer.
- Node.js version supported by your installed Pi version.

## Install

### From a Git Repository

After this repository is pushed to GitHub:

```bash
pi install git:github.com/<owner>/pi-extensions
```

The package declares Pi extensions in `package.json`:

```json
{
  "pi": {
    "extensions": ["./extensions/batch-tools/index.ts"]
  }
}
```

### Local Development

Clone the repository, install dependencies for editor/type support, and load an extension explicitly:

```bash
git clone https://github.com/<owner>/pi-extensions.git
cd pi-extensions
npm install
pi -e ./extensions/batch-tools/index.ts
```

For persistent local usage, add the extension path to your Pi `settings.json`:

```json
{
  "extensions": [
    "/absolute/path/to/pi-extensions/extensions/batch-tools/index.ts"
  ]
}
```

Pi also auto-discovers extensions placed in:

```text
~/.pi/agent/extensions/*.ts
~/.pi/agent/extensions/*/index.ts
<project>/.pi/extensions/*.ts
<project>/.pi/extensions/*/index.ts
```

Project-local extensions load only after the project is trusted.

## Batch Tools

`batch_tools` accepts a list of tool calls and executes them sequentially:

```json
{
  "calls": [
    { "tool": "ls", "input": { "path": ".", "limit": 20 } },
    { "tool": "read", "input": { "path": "package.json" } },
    { "tool": "grep", "input": { "pattern": "TODO", "path": "src" } }
  ]
}
```

Supported built-in tools:

- `read`
- `bash`
- `edit`
- `write`
- `grep`
- `find`
- `ls`

The extension only invokes built-in tools available in the current session. It does not execute custom tools registered by other extensions, because Pi's public extension API currently exposes custom tool metadata but not a generic "execute another tool" function.

For measured results, see [Batch Tools Benchmark](./docs/benchmarks/batch-tools.md).

## Development

Add new extensions as separate folders:

```text
extensions/
  batch-tools/
    index.ts
  next-extension/
    index.ts
```

When adding an extension:

1. Add the entry point to `package.json` under `pi.extensions`.
2. Add or update README documentation.
3. Add benchmark or usage docs under `docs/` when useful.
4. Run:

```bash
npm run typecheck
```

Commit each feature separately with clear English commit messages, for example:

```text
feat: add batch tools extension
docs: document batch tools benchmark
```

## Security

Pi extensions run with your local user permissions. Install and run extensions only from repositories you trust.

## License

MIT
