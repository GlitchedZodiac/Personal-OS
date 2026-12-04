import Anthropic from "@anthropic-ai/sdk";
import type OpenAI from "openai";
import { openai, hasOpenAIKey, CHAT_MODEL, COACH_MODEL } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { recordAIUsage } from "@/lib/ai-usage";

// One door for every text/vision AI call (2026-12, multi-user phase 1).
//
// Call sites keep the OpenAI chat-completions shape they were written in:
// `aiChatCompletion({...same params..., surface})`. On the OpenAI engine the
// params go through untouched, so nothing about today's behaviour changes. On
// the Anthropic engine they are translated to the Messages API and the answer
// comes back in the chat-completions shape, so each caller reads it the same.
//
// Speech-to-text stays on OpenAI: Anthropic has no transcription API. Those
// callers use `assertTranscriptionAvailable()` + `assertUnderSpendCap()`.

function cleanEnv(value: string | undefined): string | undefined {
  if (!value) return value;
  return value.replace(/\\r\\n/g, "").replace(/\\n/g, "").replace(/\\r/g, "").trim();
}

const anthropicKey = cleanEnv(process.env.ANTHROPIC_API_KEY);
export const hasAnthropicKey = Boolean(anthropicKey);

// Claude tiers, mirroring the OpenAI registry in lib/openai.ts. Env overrides
// each, like OPENAI_MODEL / OPENAI_COACH_MODEL.
export const CLAUDE_CHAT_MODEL = cleanEnv(process.env.CLAUDE_MODEL) || "claude-sonnet-5-5";
export const CLAUDE_COACH_MODEL = cleanEnv(process.env.CLAUDE_COACH_MODEL) || "claude-opus-5-5";
export const CLAUDE_FAST_MODEL = cleanEnv(process.env.CLAUDE_FAST_MODEL) || "claude-haiku-5-5";

/** Refusal fallbacks route a declined request to another model server-side. */
export const CLAUDE_FALLBACK_BETA = "server-side-fallback-2026-07-01";

let anthropicClient: Anthropic | null = null;
export function getAnthropic(): Anthropic {
  if (!anthropicClient) {
    anthropicClient = new Anthropic({ apiKey: anthropicKey || "missing-anthropic-api-key" });
  }
  return anthropicClient;
}

/** Haiku has no server-side fallback; Sonnet and Opus 5.5 take "default". */
export function claudeFallbacks(model: string): { betas?: string[]; fallbacks?: "default" } {
  if (/haiku/i.test(model)) return {};
  return { betas: [CLAUDE_FALLBACK_BETA], fallbacks: "default" };
}

// ---------------------------------------------------------------------------
// Engine + cap settings (UserSettings.data.aiEngine / aiMonthlyCapUsd)

export type AIEngine = "openai" | "anthropic";

interface AISettings {
  engine: AIEngine | null;
  monthlyCapUsd: number | null;
}

const SETTINGS_TTL_MS = 30_000;
let cachedSettings: { at: number; value: AISettings } | null = null;

export function clearAISettingsCache() {
  cachedSettings = null;
}

export function parseAISettings(data: unknown): AISettings {
  const d = (data ?? {}) as { aiEngine?: unknown; aiMonthlyCapUsd?: unknown };
  const engine = d.aiEngine === "anthropic" || d.aiEngine === "openai" ? d.aiEngine : null;
  const cap = typeof d.aiMonthlyCapUsd === "number" && Number.isFinite(d.aiMonthlyCapUsd) && d.aiMonthlyCapUsd > 0
    ? d.aiMonthlyCapUsd
    : null;
  return { engine, monthlyCapUsd: cap };
}

async function readAISettings(): Promise<AISettings> {
  if (cachedSettings && Date.now() - cachedSettings.at < SETTINGS_TTL_MS) return cachedSettings.value;
  let value: AISettings = { engine: null, monthlyCapUsd: null };
  try {
    const row = await prisma.userSettings.findUnique({ where: { id: "default" }, select: { data: true } });
    value = parseAISettings(row?.data);
  } catch {
    // settings unreadable: fall back to env defaults below
  }
  cachedSettings = { at: Date.now(), value };
  return value;
}

/**
 * Which engine serves a call: the setting, else AI_ENGINE, else OpenAI — but
 * never one with no key while the other has one.
 */
export function pickEngine(
  preferred: AIEngine | null,
  keys: { openai: boolean; anthropic: boolean },
  envDefault: string | undefined = cleanEnv(process.env.AI_ENGINE)
): AIEngine {
  const wanted: AIEngine = preferred ?? (envDefault === "anthropic" ? "anthropic" : "openai");
  if (wanted === "anthropic" && keys.anthropic) return "anthropic";
  if (wanted === "openai" && keys.openai) return "openai";
  if (keys.anthropic && !keys.openai) return "anthropic";
  return "openai";
}

export async function resolveEngine(): Promise<AIEngine> {
  const settings = await readAISettings();
  return pickEngine(settings.engine, { openai: hasOpenAIKey, anthropic: hasAnthropicKey });
}

// ---------------------------------------------------------------------------
// Monthly spend cap

export class AISpendCapError extends Error {
  readonly kind = "cap" as const;
  constructor(public capUsd: number, public spentUsd: number) {
    super(`AI spend cap reached: $${spentUsd.toFixed(2)} of $${capUsd.toFixed(2)} this month`);
    this.name = "AISpendCapError";
  }
}

export class AITranscriptionUnavailableError extends Error {
  readonly kind = "no_transcription" as const;
  constructor() {
    super("Voice transcription needs an OpenAI key; Anthropic has no speech-to-text.");
    this.name = "AITranscriptionUnavailableError";
  }
}

function envCap(): number | null {
  const n = Number(cleanEnv(process.env.AI_MONTHLY_CAP_USD));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Start of the current calendar month, UTC. */
export function monthStartUtc(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export async function getMonthlyCapStatus(): Promise<{ capUsd: number | null; spentUsd: number }> {
  const settings = await readAISettings();
  const capUsd = settings.monthlyCapUsd ?? envCap();
  const agg = await prisma.aIUsageEvent.aggregate({
    where: { createdAt: { gte: monthStartUtc() } },
    _sum: { costUsd: true },
  });
  return { capUsd, spentUsd: Number(agg._sum.costUsd ?? 0) };
}

/** Throws AISpendCapError once this month's metered spend reaches the cap. */
export async function assertUnderSpendCap(): Promise<void> {
  const settings = await readAISettings();
  const capUsd = settings.monthlyCapUsd ?? envCap();
  if (!capUsd) return;
  const { spentUsd } = await getMonthlyCapStatus();
  if (spentUsd >= capUsd) throw new AISpendCapError(capUsd, spentUsd);
}

export function assertTranscriptionAvailable(): void {
  if (!hasOpenAIKey) throw new AITranscriptionUnavailableError();
}

/** Is any engine usable at all? */
export const hasAnyAIKey = hasOpenAIKey || hasAnthropicKey;

// ---------------------------------------------------------------------------
// Translation: OpenAI chat-completions params -> Anthropic Messages

type ChatParams = OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming;
type ChatCompletion = OpenAI.Chat.Completions.ChatCompletion;
type ClaudeBlock = Anthropic.Beta.Messages.BetaContentBlockParam;
type ClaudeMessage = Anthropic.Beta.Messages.BetaMessageParam;

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);

function parseDataUrl(url: string): { mime: string; data: string } | null {
  const m = /^data:([^;,]+)(?:;[^,]*)?;base64,([\s\S]*)$/.exec(url);
  return m ? { mime: m[1].toLowerCase(), data: m[2] } : null;
}

/** An OpenAI image_url (data URL or https) as a Claude image block. */
export function imageUrlToClaude(url: string): ClaudeBlock {
  const parsed = parseDataUrl(url);
  if (parsed) {
    const media = IMAGE_TYPES.has(parsed.mime) ? parsed.mime : "image/jpeg";
    return {
      type: "image",
      source: { type: "base64", media_type: media as "image/jpeg", data: parsed.data },
    };
  }
  return { type: "image", source: { type: "url", url } };
}

function partToClaude(part: unknown): ClaudeBlock | null {
  const p = part as {
    type?: string;
    text?: string;
    image_url?: { url?: string } | string;
    file?: { file_data?: string; filename?: string };
  };
  if (p?.type === "text" && typeof p.text === "string") {
    return p.text ? { type: "text", text: p.text } : null;
  }
  if (p?.type === "image_url") {
    const url = typeof p.image_url === "string" ? p.image_url : p.image_url?.url;
    return url ? imageUrlToClaude(url) : null;
  }
  if (p?.type === "file" && p.file?.file_data) {
    const parsed = parseDataUrl(p.file.file_data);
    if (parsed && parsed.mime === "application/pdf") {
      return {
        type: "document",
        source: { type: "base64", media_type: "application/pdf", data: parsed.data },
        ...(p.file.filename ? { title: p.file.filename } : {}),
      };
    }
  }
  return null;
}

function contentToClaude(content: unknown): string | ClaudeBlock[] {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  // Documents and images go before the text, as the Messages docs advise.
  const blocks = content.map(partToClaude).filter((b): b is ClaudeBlock => b !== null);
  return [...blocks.filter((b) => b.type !== "text"), ...blocks.filter((b) => b.type === "text")];
}

function isEmpty(content: string | ClaudeBlock[]): boolean {
  return typeof content === "string" ? content.trim() === "" : content.length === 0;
}

export function toClaudeMessages(messages: ChatParams["messages"]): { system: string; messages: ClaudeMessage[] } {
  const system: string[] = [];
  const out: ClaudeMessage[] = [];
  for (const m of messages) {
    const role = (m as { role: string }).role;
    const content = (m as { content?: unknown }).content;
    if (role === "system" || role === "developer") {
      const text = typeof content === "string"
        ? content
        : Array.isArray(content)
          ? content.map((p) => (p as { text?: string }).text ?? "").join("\n")
          : "";
      if (text.trim()) system.push(text);
      continue;
    }
    if (role === "assistant") {
      const fc = (m as { function_call?: { name: string; arguments: string } }).function_call;
      const text = typeof content === "string" ? content : "";
      const said = fc ? `${text}${text ? "\n" : ""}[called ${fc.name} ${fc.arguments}]` : text;
      if (said.trim()) out.push({ role: "assistant", content: said });
      continue;
    }
    if (role === "function" || role === "tool") {
      const text = typeof content === "string" ? content : JSON.stringify(content ?? "");
      out.push({ role: "user", content: `[tool result] ${text}` });
      continue;
    }
    const converted = contentToClaude(content);
    if (!isEmpty(converted)) out.push({ role: "user", content: converted });
  }
  // Claude's conversation opens with the user.
  while (out.length > 0 && out[0].role === "assistant") out.shift();
  return { system: system.join("\n\n"), messages: out };
}

/** Pull the JSON object out of a reply that may carry fences or prose. */
export function extractJsonText(text: string): string {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
  const body = (fenced ? fenced[1] : text).trim();
  const start = body.search(/[[{]/);
  if (start < 0) return body;
  const open = body[start];
  const close = open === "{" ? "}" : "]";
  const end = body.lastIndexOf(close);
  return end > start ? body.slice(start, end + 1) : body.slice(start);
}

type Effort = "low" | "medium" | "high";

export function claudeModelFor(params: Pick<ChatParams, "model" | "reasoning_effort">): {
  model: string;
  effort: Effort;
  thinkingOff: boolean;
} {
  if (params.model === COACH_MODEL) return { model: CLAUDE_COACH_MODEL, effort: "medium", thinkingOff: false };
  const re = params.reasoning_effort;
  // "none" = a quick, cheap call (titles, voice parsing under a 4 s budget).
  if (re === "none" || re === "minimal") return { model: CLAUDE_FAST_MODEL, effort: "low", thinkingOff: true };
  if (re === "high") return { model: CLAUDE_CHAT_MODEL, effort: "high", thinkingOff: false };
  if (re === "medium") return { model: CLAUDE_CHAT_MODEL, effort: "medium", thinkingOff: false };
  return { model: CLAUDE_CHAT_MODEL, effort: "low", thinkingOff: false };
}

function finishFromStop(stop: string | null | undefined): ChatCompletion["choices"][number]["finish_reason"] {
  switch (stop) {
    case "max_tokens":
      return "length";
    case "tool_use":
      return "function_call";
    case "refusal":
      return "content_filter";
    default:
      return "stop";
  }
}

type RequestOptions = { signal?: AbortSignal; timeout?: number };

async function claudeChatCompletion(params: ChatParams, options?: RequestOptions): Promise<ChatCompletion> {
  const client = getAnthropic();
  const { model, effort, thinkingOff } = claudeModelFor(params);
  const { system: baseSystem, messages } = toClaudeMessages(params.messages);

  const rf = params.response_format as
    | { type: "json_schema"; json_schema: { name: string; schema?: Record<string, unknown> } }
    | { type: "json_object" }
    | { type: "text" }
    | undefined;

  const systemParts = [baseSystem];
  let format: { type: "json_schema"; schema: Record<string, unknown> } | null = null;
  if (rf?.type === "json_schema" && rf.json_schema.schema) {
    format = { type: "json_schema", schema: rf.json_schema.schema };
  } else if (rf?.type === "json_object") {
    systemParts.push("Respond with one JSON object only: no prose and no code fences.");
  }

  const functions = (params.functions ?? []) as Array<{ name: string; description?: string; parameters?: Record<string, unknown> }>;
  const tools = functions.map((f) => ({
    name: f.name,
    description: f.description ?? "",
    input_schema: (f.parameters ?? { type: "object", properties: {} }) as Anthropic.Beta.Messages.BetaTool.InputSchema,
  }));

  // max_tokens on Claude also covers thinking, so leave room above the
  // caller's visible-answer budget.
  const asked = params.max_completion_tokens ?? params.max_tokens ?? 4000;
  const maxTokens = Math.min(Math.max(asked + 6000, 8000), 16000);

  const build = (withFormat: boolean) => {
    const sys = [...systemParts];
    if (format && !withFormat) {
      sys.push(`Respond with one JSON object only, matching this JSON schema exactly:\n${JSON.stringify(format.schema)}`);
    }
    return {
      model,
      max_tokens: maxTokens,
      ...(sys.join("\n\n").trim() ? { system: sys.join("\n\n") } : {}),
      messages,
      ...(thinkingOff ? { thinking: { type: "disabled" as const } } : {}),
      output_config: {
        effort,
        ...(withFormat && format ? { format } : {}),
      },
      ...(tools.length > 0 ? { tools, tool_choice: { type: "auto" as const } } : {}),
      ...claudeFallbacks(model),
    };
  };

  // Only pass what the caller set: the SDK rejects `timeout: undefined`
  // ("timeout must be an integer") — caught by the self-smoke.
  const reqOpts: RequestOptions = {};
  if (options?.signal) reqOpts.signal = options.signal;
  if (typeof options?.timeout === "number") reqOpts.timeout = Math.round(options.timeout);
  let response: Anthropic.Beta.Messages.BetaMessage;
  try {
    response = await client.beta.messages.create(build(true) as never, reqOpts);
  } catch (error) {
    // A schema the structured-output grammar can't take: ask in words instead.
    if (format && error instanceof Anthropic.BadRequestError && /schema|format/i.test(error.message)) {
      response = await client.beta.messages.create(build(false) as never, reqOpts);
    } else {
      throw error;
    }
  }

  const text = response.content
    .filter((b): b is Anthropic.Beta.Messages.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();
  const toolUse = response.content.find(
    (b): b is Anthropic.Beta.Messages.BetaToolUseBlock => b.type === "tool_use"
  );

  const wantsJson = rf?.type === "json_schema" || rf?.type === "json_object";
  const content = response.stop_reason === "refusal" ? null : wantsJson && text ? extractJsonText(text) : text || null;

  const u = response.usage;
  const inputTokens = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
  const outputTokens = u.output_tokens ?? 0;

  const message = {
    role: "assistant" as const,
    content,
    refusal: response.stop_reason === "refusal" ? "declined" : null,
    ...(toolUse ? { function_call: { name: toolUse.name, arguments: JSON.stringify(toolUse.input ?? {}) } } : {}),
  };

  return {
    id: response.id,
    object: "chat.completion",
    created: Math.floor(Date.now() / 1000),
    model: response.model,
    choices: [
      {
        index: 0,
        finish_reason: toolUse ? "function_call" : finishFromStop(response.stop_reason),
        logprobs: null,
        message,
      },
    ],
    usage: { prompt_tokens: inputTokens, completion_tokens: outputTokens, total_tokens: inputTokens + outputTokens },
  } as ChatCompletion;
}

/**
 * Every text/vision call. `surface` labels it in the usage log; usage is
 * recorded here, so callers no longer call recordAIUsage themselves.
 */
export async function aiChatCompletion(
  params: ChatParams & { surface: string },
  options?: RequestOptions
): Promise<ChatCompletion> {
  const { surface, ...rest } = params;
  await assertUnderSpendCap();
  const engine = await resolveEngine();

  if (engine === "anthropic") {
    const completion = await claudeChatCompletion(rest, options);
    recordAIUsage({
      surface,
      model: completion.model,
      inputTokens: completion.usage?.prompt_tokens ?? 0,
      outputTokens: completion.usage?.completion_tokens ?? 0,
    });
    return completion;
  }

  const completion = await openai.chat.completions.create(rest, options);
  recordAIUsage({
    surface,
    model: rest.model,
    inputTokens: completion.usage?.prompt_tokens ?? 0,
    outputTokens: completion.usage?.completion_tokens ?? 0,
  });
  return completion;
}

export { CHAT_MODEL, COACH_MODEL };
