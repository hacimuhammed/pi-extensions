# Batch Tools Benchmark

This benchmark compares the same project-analysis prompt with and without the `batch_tools` extension.

## Scenario

- Project: Expo React Native application.
- Task: inspect project structure, read key source files, summarize architecture, and identify risks.
- Batch-enabled run tools: `read`, `bash`, `grep`, `find`, `ls`, `batch_tools`.
- Control run tools: `read`, `bash`, `grep`, `find`, `ls`.
- Both runs used the same prompt and the same Pi runtime.

The prompt asked the agent to inspect files such as:

- `package.json`
- `app.json`
- `app/_layout.tsx`
- `app/(tabs)/todo.tsx`
- `app/(tabs)/notes.tsx`
- `app/add-task.tsx`
- `app/add-group.tsx`
- `app/edit-group.tsx`
- `app/settings.tsx`
- `app/stats.tsx`
- `components/share-todo-modal.tsx`
- `constants/i18n.tsx`
- `constants/theme.ts`

## Results

| Metric | Batch enabled | Batch disabled | Delta |
|---|---:|---:|---:|
| Runtime seconds | 34.0 | 64.9 | -47.7% |
| LLM assistant requests | 3 | 6 | -50.0% |
| Pi-visible tool calls | 6 | 27 | -77.8% |
| Tool result messages | 6 | 27 | -77.8% |
| Logical built-in operations | 19 | 27 | -29.6% |
| Operations hidden inside `batch_tools` | 14 | 0 | n/a |
| Input tokens | 45,157 | 46,444 | -2.8% |
| Cache-read tokens | 48,000 | 144,256 | -66.7% |
| Output tokens | 2,799 | 5,419 | -48.3% |
| Total tokens | 95,956 | 196,119 | -51.1% |
| Reported cost | $0.000000 | $0.000000 | n/a |

## Tool Breakdown

| Metric | Batch enabled | Batch disabled |
|---|---|---|
| Pi-visible tool results by tool | `batch_tools: 1`, `ls: 3`, `read: 2` | `ls: 6`, `read: 21` |
| Logical operations by tool | `ls: 4`, `read: 15` | `ls: 6`, `read: 21` |

## Interpretation

Batch mode compressed the first large inspection pass into one `batch_tools` call containing 14 inner operations.

In this benchmark, batch mode reduced Pi-visible tool calls from 27 to 6 and total reported tokens from 196,119 to 95,956.

The token reduction is not only from fewer tool calls. The model also made fewer follow-up requests and emitted a shorter final answer. Results can vary by model, prompt, project size, and how aggressively the model chooses to use `batch_tools`.

Reported cost is zero because the tested model preset reported zero pricing fields in Pi usage metadata.
