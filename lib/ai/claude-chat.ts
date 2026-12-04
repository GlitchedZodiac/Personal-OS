import type Anthropic from "@anthropic-ai/sdk";
import { CHAT_RESPONSES_TOOLS } from "@/lib/ai-prompts";
import type { ChatUserContent } from "@/lib/chat-photos";
import { imageUrlToClaude } from "@/lib/ai/engine";

// The chat's tools and photo turns in Messages API shape. The definitions
// stay single-sourced in lib/ai-prompts.ts (Responses shape); this only
// re-wraps them for Claude.

type ResponsesTool = { name: string; description?: string; parameters?: unknown };

export function toClaudeTool(tool: ResponsesTool): Anthropic.Beta.Messages.BetaTool {
  return {
    name: tool.name,
    description: tool.description ?? "",
    input_schema: (tool.parameters ?? { type: "object", properties: {} }) as Anthropic.Beta.Messages.BetaTool.InputSchema,
  };
}

export const CLAUDE_CHAT_TOOLS: Anthropic.Beta.Messages.BetaTool[] = (
  CHAT_RESPONSES_TOOLS as unknown as ResponsesTool[]
).map(toClaudeTool);

/** One user turn: every photo of the capture first, then the words. */
export function claudeUserContent(
  content: ChatUserContent
): string | Anthropic.Beta.Messages.BetaContentBlockParam[] {
  if (typeof content === "string") return content;
  const images = content
    .filter((p): p is { type: "input_image"; image_url: string } => p.type === "input_image")
    .map((p) => imageUrlToClaude(p.image_url));
  const texts = content
    .filter((p): p is { type: "input_text"; text: string } => p.type === "input_text" && p.text !== "")
    .map((p) => ({ type: "text" as const, text: p.text }));
  return [...images, ...texts];
}
