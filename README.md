# Pi Extensions

A collection of extensions for the [Pi coding agent](https://www.npmjs.com/package/@earendil-works/pi-coding-agent).

## Extensions

| Extension | Tool | Description |
|---|---|---|
| [`batch-tools`](./extensions/batch-tools/index.ts) | `batch_tools` | Runs multiple built-in Pi tool operations through one tool call. |

## Requirements

- Pi coding agent `0.79.1` or newer.
- Node.js version supported by your installed Pi version.

## Install

Install directly from GitHub:

```bash
pi install git:github.com/hacimuhammed/pi-extensions
```

Or clone the repository and load the extension manually:

```bash
git clone https://github.com/hacimuhammed/pi-extensions.git
cd pi-extensions
pi -e ./extensions/batch-tools/index.ts
```

For persistent local usage, add the extension path to your Pi settings:

```json
{
  "extensions": [
    "/absolute/path/to/pi-extensions/extensions/batch-tools/index.ts"
  ]
}
```

Pi also auto-loads extensions placed in:

```text
~/.pi/agent/extensions/*.ts
~/.pi/agent/extensions/*/index.ts
<project>/.pi/extensions/*.ts
<project>/.pi/extensions/*/index.ts
```

Project-local extensions load only after the project is trusted.

## Batch Tools

`batch_tools` groups multiple built-in Pi tool operations into one tool call to reduce round trips,
token usage, and cost.

For details and benchmark results, see [Batch Tools Benchmark](./docs/benchmarks/batch-tools.md).

## License

MIT
