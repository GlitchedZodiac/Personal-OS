import { beforeEach, describe, expect, it, vi } from "vitest";

// Neither model is ever called: both SDK clients are stubs that record what
// they were asked and return what the test queued.
const mocks = vi.hoisted(() => ({
  openaiCreate: vi.fn(),
  claudeCreate: vi.fn(),
  recordAIUsage: vi.fn(),
  settings: { data: {} as Record<string, unknown> },
  spent: 0,
}));

vi.mock("@/lib/openai", () => ({
  openai: { chat: { completions: { create: mocks.openaiCreate } } },
  CHAT_MODEL: "gpt-chat",
  COACH_MODEL: "gpt-coach",
  hasOpenAIKey: true,
}));
vi.mock("@/lib/ai-usage", () => ({ recordAIUsage: mocks.recordAIUsage }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    userSettings: { findUnique: vi.fn(async () => ({ data: mocks.settings.data })) },
    aIUsageEvent: { aggregate: vi.fn(async () => ({ _sum: { costUsd: mocks.spent } })) },
  },
}));
vi.mock("@anthropic-ai/sdk", () => {
  class BadRequestError extends Error {}
  class Anthropic {
    static BadRequestError = BadRequestError;
    beta = { messages: { create: mocks.claudeCreate } };
  }
  return { default: Anthropic };
});

import {
  aiChatCompletion,
  AISpendCapError,
  claudeFallbacks,
  claudeModelFor,
  clearAISettingsCache,
  extractJsonText,
  parseAISettings,
  pickEngine,
  toClaudeMessages,
} from "@/lib/ai/engine";
const { classifyAIError } = await vi.importActual<typeof import("@/lib/ai-usage")>("@/lib/ai-usage");

beforeEach(() => {
  mocks.openaiCreate.mockReset();
  mocks.claudeCreate.mockReset();
  mocks.recordAIUsage.mockReset();
  mocks.settings.data = {};
  mocks.spent = 0;
  clearAISettingsCache();
});

describe("pickEngine", () => {
  it("honours the setting when that engine has a key", () => {
    expect(pickEngine("anthropic", { openai: true, anthropic: true })).toBe("anthropic");
    expect(pickEngine("openai", { openai: true, anthropic: true })).toBe("openai");
  });
  it("never picks an engine with no key while the other has one", () => {
    expect(pickEngine("anthropic", { openai: true, anthropic: false })).toBe("openai");
    expect(pickEngine("openai", { openai: false, anthropic: true })).toBe("anthropic");
  });
  it("falls back to AI_ENGINE, then OpenAI", () => {
    expect(pickEngine(null, { openai: true, anthropic: true }, "anthropic")).toBe("anthropic");
    expect(pickEngine(null, { openai: true, anthropic: true }, undefined)).toBe("openai");
  });
});

describe("parseAISettings", () => {
  it("reads the engine and a positive cap, ignoring junk", () => {
    expect(parseAISettings({ aiEngine: "anthropic", aiMonthlyCapUsd: 5 })).toEqual({ engine: "anthropic", monthlyCapUsd: 5 });
    expect(parseAISettings({ aiEngine: "gemini", aiMonthlyCapUsd: -1 })).toEqual({ engine: null, monthlyCapUsd: null });
    expect(parseAISettings(null)).toEqual({ engine: null, monthlyCapUsd: null });
  });
});

describe("toClaudeMessages", () => {
  it("lifts system text out, keeps images before words, and opens with the user", () => {
    const { system, messages } = toClaudeMessages([
      { role: "system", content: "Be brief." },
      { role: "assistant", content: "stray opener" },
      {
        role: "user",
        content: [
          { type: "text", text: "Read this label" },
          { type: "image_url", image_url: { url: "data:image/png;base64,AAAA" } },
        ],
      },
    ]);
    expect(system).toBe("Be brief.");
    expect(messages).toHaveLength(1);
    expect(messages[0].role).toBe("user");
    expect(messages[0].content).toEqual([
      { type: "image", source: { type: "base64", media_type: "image/png", data: "AAAA" } },
      { type: "text", text: "Read this label" },
    ]);
  });

  it("turns a PDF file part into a document block", () => {
    const { messages } = toClaudeMessages([
      {
        role: "user",
        content: [
          { type: "file", file: { filename: "scan.pdf", file_data: "data:application/pdf;base64,JVBE" } },
        ] as never,
      },
    ]);
    expect(messages[0].content).toEqual([
      { type: "document", source: { type: "base64", media_type: "application/pdf", data: "JVBE" }, title: "scan.pdf" },
    ]);
  });
});

describe("extractJsonText", () => {
  it("pulls the object out of fences and prose", () => {
    expect(extractJsonText('```json\n{"a":1}\n```')).toBe('{"a":1}');
    expect(extractJsonText('Here you go: {"a":{"b":2}} done')).toBe('{"a":{"b":2}}');
  });
});

describe("claudeModelFor", () => {
  it("maps the coach tier to Opus and quick calls to Haiku with thinking off", () => {
    expect(claudeModelFor({ model: "gpt-coach" }).model).toBe("claude-opus-5-5");
    expect(claudeModelFor({ model: "gpt-chat", reasoning_effort: "none" })).toEqual({
      model: "claude-haiku-5-5",
      effort: "low",
      thinkingOff: true,
    });
    expect(claudeModelFor({ model: "gpt-chat" }).model).toBe("claude-sonnet-5-5");
  });
  it("asks for refusal fallbacks on Sonnet and Opus only", () => {
    expect(claudeFallbacks("claude-sonnet-5-5")).toEqual({ betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" });
    expect(claudeFallbacks("claude-haiku-5-5")).toEqual({});
  });
});

describe("aiChatCompletion", () => {
  it("passes OpenAI calls through untouched and meters them", async () => {
    mocks.openaiCreate.mockResolvedValue({
      choices: [{ message: { content: "hi" }, finish_reason: "stop" }],
      usage: { prompt_tokens: 10, completion_tokens: 2 },
    });
    const out = await aiChatCompletion({
      surface: "test",
      model: "gpt-chat",
      messages: [{ role: "user", content: "hello" }],
      max_completion_tokens: 50,
    });
    expect(out.choices[0].message.content).toBe("hi");
    expect(mocks.openaiCreate.mock.calls[0][0]).toEqual({
      model: "gpt-chat",
      messages: [{ role: "user", content: "hello" }],
      max_completion_tokens: 50,
    });
    expect(mocks.recordAIUsage).toHaveBeenCalledWith({ surface: "test", model: "gpt-chat", inputTokens: 10, outputTokens: 2 });
  });

  it("answers on Claude in the chat-completions shape, with structured output", async () => {
    mocks.settings.data = { aiEngine: "anthropic" };
    vi.stubEnv("ANTHROPIC_API_KEY", "sk-test");
    // hasAnthropicKey is read at import; re-import the module with the key set.
    vi.resetModules();
    const engine = await import("@/lib/ai/engine");
    mocks.claudeCreate.mockResolvedValue({
      id: "msg_1",
      model: "claude-sonnet-5-5",
      stop_reason: "end_turn",
      content: [{ type: "thinking", thinking: "" }, { type: "text", text: '{"kcal":120}' }],
      usage: { input_tokens: 100, output_tokens: 20, cache_read_input_tokens: 5, cache_creation_input_tokens: 0 },
    });
    const out = await engine.aiChatCompletion({
      surface: "photo",
      model: "gpt-chat",
      messages: [
        { role: "system", content: "Read labels." },
        { role: "user", content: "label" },
      ],
      response_format: { type: "json_schema", json_schema: { name: "l", schema: { type: "object" }, strict: true } },
    });
    const sent = mocks.claudeCreate.mock.calls[0][0];
    expect(sent.model).toBe("claude-sonnet-5-5");
    expect(sent.system).toBe("Read labels.");
    expect(sent.output_config).toEqual({ effort: "low", format: { type: "json_schema", schema: { type: "object" } } });
    expect(sent.fallbacks).toBe("default");
    expect("temperature" in sent).toBe(false);
    expect(JSON.parse(out.choices[0].message.content ?? "")).toEqual({ kcal: 120 });
    expect(out.usage).toEqual({ prompt_tokens: 105, completion_tokens: 20, total_tokens: 125 });
    expect(mocks.recordAIUsage).toHaveBeenCalledWith({ surface: "photo", model: "claude-sonnet-5-5", inputTokens: 105, outputTokens: 20 });
    vi.unstubAllEnvs();
  });

  it("maps a Claude tool call to function_call for the workout-plan chat", async () => {
    mocks.settings.data = { aiEngine: "anthropic" };
    vi.stubEnv("ANTHROPIC_API_KEY", "sk-test");
    vi.resetModules();
    const engine = await import("@/lib/ai/engine");
    mocks.claudeCreate.mockResolvedValue({
      id: "msg_2",
      model: "claude-sonnet-5-5",
      stop_reason: "tool_use",
      content: [{ type: "tool_use", id: "tu_1", name: "create_plan", input: { weeks: 4 } }],
      usage: { input_tokens: 1, output_tokens: 1 },
    });
    const out = await engine.aiChatCompletion({
      surface: "workout_plan_chat",
      model: "gpt-chat",
      messages: [{ role: "user", content: "plan" }],
      functions: [{ name: "create_plan", description: "d", parameters: { type: "object", properties: {} } }],
      function_call: "auto",
      temperature: 0.7,
    });
    expect(mocks.claudeCreate.mock.calls[0][0].tools[0].name).toBe("create_plan");
    expect(out.choices[0].message.function_call).toEqual({ name: "create_plan", arguments: '{"weeks":4}' });
    vi.unstubAllEnvs();
  });

  it("stops before calling anything once the monthly cap is spent", async () => {
    mocks.settings.data = { aiMonthlyCapUsd: 5 };
    mocks.spent = 5.01;
    await expect(
      aiChatCompletion({ surface: "t", model: "gpt-chat", messages: [{ role: "user", content: "x" }] })
    ).rejects.toBeInstanceOf(AISpendCapError);
    expect(mocks.openaiCreate).not.toHaveBeenCalled();
  });

  it("lets calls through under the cap", async () => {
    mocks.settings.data = { aiMonthlyCapUsd: 5 };
    mocks.spent = 4.99;
    mocks.openaiCreate.mockResolvedValue({ choices: [{ message: { content: "ok" } }], usage: {} });
    await aiChatCompletion({ surface: "t", model: "gpt-chat", messages: [{ role: "user", content: "x" }] });
    expect(mocks.openaiCreate).toHaveBeenCalledTimes(1);
  });
});

describe("classifyAIError", () => {
  it("names the cap, Anthropic errors and OpenAI errors in words he can act on", () => {
    expect(classifyAIError(new AISpendCapError(5, 5.2)).kind).toBe("cap");
    const claude401 = { status: 401, error: { type: "error", error: { type: "authentication_error", message: "bad key" } } };
    expect(classifyAIError(claude401).userMessage).toContain("ANTHROPIC_API_KEY");
    const claudeBroke = { status: 400, error: { type: "error", error: { type: "invalid_request_error", message: "Your credit balance is too low" } } };
    expect(classifyAIError(claudeBroke).kind).toBe("quota");
    expect(classifyAIError({ status: 429, error: { code: "rate_limit" } }).userMessage).toContain("OpenAI");
  });
});

describe("Claude request options", () => {
  it("sends no undefined timeout or signal (the SDK rejects them)", async () => {
    mocks.settings.data = { aiEngine: "anthropic" };
    vi.stubEnv("ANTHROPIC_API_KEY", "sk-test");
    vi.resetModules();
    const engine = await import("@/lib/ai/engine");
    mocks.claudeCreate.mockResolvedValue({
      id: "m", model: "claude-sonnet-5-5", stop_reason: "end_turn",
      content: [{ type: "text", text: "ok" }], usage: { input_tokens: 1, output_tokens: 1 },
    });
    await engine.aiChatCompletion({ surface: "t", model: "gpt-chat", messages: [{ role: "user", content: "x" }] });
    expect(mocks.claudeCreate.mock.calls[0][1]).toEqual({});
    vi.unstubAllEnvs();
  });
});
