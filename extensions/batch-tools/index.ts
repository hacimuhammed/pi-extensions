import type {
	AgentToolResult,
	ExtensionAPI,
	ExtensionContext,
	ToolDefinition,
} from "@earendil-works/pi-coding-agent";
import {
	createBashToolDefinition,
	createEditToolDefinition,
	createFindToolDefinition,
	createGrepToolDefinition,
	createLsToolDefinition,
	createReadToolDefinition,
	createWriteToolDefinition,
} from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

const BATCH_TOOL_NAME = "batch_tools";
const SUPPORTED_TOOLS = ["read", "bash", "edit", "write", "grep", "find", "ls"] as const;

type SupportedToolName = (typeof SUPPORTED_TOOLS)[number];
// biome-ignore lint/suspicious/noExplicitAny: Built-in tool definitions use different parameter schemas.
type SupportedToolDefinitions = Record<SupportedToolName, ToolDefinition<any, any>>;

const batchToolsSchema = Type.Object({
	calls: Type.Array(
		Type.Object({
			tool: Type.String({
				description: `Tool name to run. Supported built-in tools: ${SUPPORTED_TOOLS.join(", ")}.`,
			}),
			input: Type.Object(
				{},
				{
					additionalProperties: true,
					description: "Input object for the target tool, using that tool's normal parameters.",
				},
			),
		}),
		{
			minItems: 1,
			description: "Tool calls to execute in order.",
		},
	),
});

function createDefinitions(cwd: string): SupportedToolDefinitions {
	return {
		read: createReadToolDefinition(cwd),
		bash: createBashToolDefinition(cwd),
		edit: createEditToolDefinition(cwd),
		write: createWriteToolDefinition(cwd),
		grep: createGrepToolDefinition(cwd),
		find: createFindToolDefinition(cwd),
		ls: createLsToolDefinition(cwd),
	};
}

function isSupportedToolName(name: string): name is SupportedToolName {
	return (SUPPORTED_TOOLS as readonly string[]).includes(name);
}

function contentToText(result: AgentToolResult<unknown>): string {
	return result.content
		.map((part) => {
			if (part.type === "text") return part.text;
			if (part.type === "image") {
				return `[image omitted from ${BATCH_TOOL_NAME} result: ${part.mimeType ?? "unknown mime type"}]`;
			}

			const contentType = (part as { type?: string }).type ?? "unknown";
			return `[${contentType} content omitted from ${BATCH_TOOL_NAME} result]`;
		})
		.join("\n");
}

function formatResults(
	results: Array<{ index: number; tool: string; ok: boolean; output?: string; error?: string }>,
): string {
	const okCount = results.filter((result) => result.ok).length;
	const lines = [
		`Batch results: ${results.length} calls, ${okCount} ok, ${results.length - okCount} error`,
	];

	for (const result of results) {
		lines.push("");
		lines.push(`--- ${result.index}. ${result.tool} ${result.ok ? "OK" : "ERROR"} ---`);
		lines.push(result.ok ? result.output || "(no text output)" : result.error || "Unknown error");
	}

	return lines.join("\n");
}

export default function batchToolsExtension(pi: ExtensionAPI) {
	pi.registerTool({
		name: BATCH_TOOL_NAME,
		label: "batch tools",
		description:
			"Execute multiple built-in pi tools in one tool call. Supports read, bash, edit, write, grep, find, and ls. Calls run sequentially and only built-in tools available in the current session may be invoked.",
		promptSnippet: "Run multiple built-in tool calls in one batch.",
		promptGuidelines: [
			"Use batch_tools when you need several read, ls, grep, find, bash, edit, or write calls in the same turn.",
			"Put calls in the exact order they should run; do not call batch_tools from inside batch_tools.",
		],
		parameters: batchToolsSchema,
		async execute(toolCallId, params, signal, _onUpdate, ctx: ExtensionContext) {
			const definitions = createDefinitions(ctx.cwd);
			const availableBuiltinTools = new Set(
				pi
					.getAllTools()
					.filter((tool) => tool.sourceInfo.source === "builtin" && isSupportedToolName(tool.name))
					.map((tool) => tool.name),
			);
			const results: Array<{
				index: number;
				tool: string;
				ok: boolean;
				output?: string;
				error?: string;
				details?: unknown;
			}> = [];

			for (let index = 0; index < params.calls.length; index++) {
				if (signal?.aborted) throw new Error("Operation aborted");

				const call = params.calls[index];
				const resultIndex = index + 1;

				if (!isSupportedToolName(call.tool)) {
					results.push({
						index: resultIndex,
						tool: call.tool,
						ok: false,
						error: `Unsupported tool: ${call.tool}. Supported tools: ${SUPPORTED_TOOLS.join(", ")}.`,
					});
					continue;
				}

				if (!availableBuiltinTools.has(call.tool)) {
					results.push({
						index: resultIndex,
						tool: call.tool,
						ok: false,
						error: `Tool is not available as a built-in tool in this session: ${call.tool}.`,
					});
					continue;
				}

				const definition = definitions[call.tool];
				const input = definition.prepareArguments
					? definition.prepareArguments(call.input)
					: call.input;

				try {
					const result = await definition.execute(
						`${toolCallId}:${resultIndex}:${call.tool}`,
						input,
						signal,
						undefined,
						ctx,
					);
					results.push({
						index: resultIndex,
						tool: call.tool,
						ok: true,
						output: contentToText(result),
						details: result.details,
					});
				} catch (error) {
					if (signal?.aborted) throw error;
					results.push({
						index: resultIndex,
						tool: call.tool,
						ok: false,
						error: error instanceof Error ? error.message : String(error),
					});
				}
			}

			return {
				content: [{ type: "text", text: formatResults(results) }],
				details: {
					callCount: results.length,
					okCount: results.filter((result) => result.ok).length,
					results: results.map(({ output: _output, ...result }) => result),
				},
			};
		},
	});
}
