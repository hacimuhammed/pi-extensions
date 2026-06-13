# Batch Tools Benchmark

`batch_tools` reduces tool usage by grouping multiple built-in Pi tool operations into one tool call.
This can reduce model round trips, token usage, and cost for workflows that need many reads, searches,
or directory listings.

This benchmark compares the same project-analysis prompt with and without the `batch_tools` extension.

- Task: inspect project structure, read key source files, summarize architecture, and identify risks.

## Results

| Metric | Batch enabled | Batch disabled | Delta |
|---|---:|---:|---:|
| Runtime seconds | 34.0 | 64.9 | -47.7% |
| Pi-visible tool calls | 6 | 27 | -77.8% |
| Cache-read tokens | 48,000 | 144,256 | -66.7% |
| Output tokens | 2,799 | 5,419 | -48.3% |
| Total tokens | 95,956 | 196,119 | -51.1% |

In this benchmark, batch mode reduced Pi-visible tool calls from 27 to 6 and total reported tokens
from 196,119 to 95,956.
