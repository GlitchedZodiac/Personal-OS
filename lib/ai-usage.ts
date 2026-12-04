import { prisma } from "@/lib/prisma";
import { ownerIdOrNull } from "@/lib/users";

// Published OpenAI prices per 1M tokens (input, output) — July 2026 rates.
// Unknown models fall back to terra rates and are flagged as estimates.
const MODEL_PRICES_PER_M: Record<string, { input: number; output: number }> = {
  "gpt-5.6-sol": { input: 5, output: 30 },
  "gpt-5.6-terra": { input: 2, output: 12 },
  "gpt-5.6-luna": { input: 0.2, output: 1.2 },
  // Anthropic list prices (Claude API, 2026-11). Thinking tokens bill as output.
  "claude-opus-5-5": { input: 4, output: 20 },
  "claude-sonnet-5-5": { input: 2, output: 10 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5 },
};

const FALLBACK_PRICE = MODEL_PRICES_PER_M["gpt-5.6-terra"];

// gpt-transcribe billing isn't token-based from our vantage point; use a
// per-minute estimate (override via env if OpenAI publishes new rates).
const TRANSCRIBE_COST_PER_MIN = Number(
  process.env.TRANSCRIBE_COST_PER_MIN || "0.006"
);
const TRANSCRIBE_FLAT_ESTIMATE_USD = 0.004; // when duration is unknown

export function estimateChatCostUsd(
  model: string,
  inputTokens: number,
  outputTokens: number
) {
  const price = MODEL_PRICES_PER_M[model] || FALLBACK_PRICE;
  return (
    (inputTokens / 1_000_000) * price.input +
    (outputTokens / 1_000_000) * price.output
  );
}

type RecordArgs = {
  surface: string; // chat | transcribe | photo | plan | insights | projections | text
  model: string;
  inputTokens?: number;
  outputTokens?: number;
  audioSeconds?: number | null;
};

/**
 * Fire-and-forget usage metering. Never throws, never blocks the response —
 * a metering failure must not break a user-facing AI call.
 */
export function recordAIUsage({
  surface,
  model,
  inputTokens = 0,
  outputTokens = 0,
  audioSeconds = null,
}: RecordArgs) {
  try {
    const costUsd =
      surface === "transcribe"
        ? audioSeconds != null
          ? (audioSeconds / 60) * TRANSCRIBE_COST_PER_MIN
          : TRANSCRIBE_FLAT_ESTIMATE_USD
        : estimateChatCostUsd(model, inputTokens, outputTokens);

    void ownerIdOrNull()
      .then((userId) =>
        prisma.aIUsageEvent.create({
          data: { surface, model, inputTokens, outputTokens, audioSeconds, costUsd, ...(userId ? { userId } : {}) },
        })
      )
      .catch((error: Error) => {
        console.warn("[ai-usage] failed to record usage:", error.message);
      });
  } catch (error) {
    // Metering must never take down an AI call — even on a stale client.
    console.warn("[ai-usage] metering skipped:", (error as Error)?.message);
  }
}

export async function getAISpend() {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [today, month] = await Promise.all([
    prisma.aIUsageEvent.aggregate({
      where: { createdAt: { gte: startOfToday } },
      _sum: { costUsd: true },
      _count: true,
    }),
    prisma.aIUsageEvent.aggregate({
      where: { createdAt: { gte: thirtyDaysAgo } },
      _sum: { costUsd: true },
      _count: true,
    }),
  ]);

  return {
    todayUsd: Number(today._sum.costUsd || 0),
    todayCalls: today._count,
    last30dUsd: Number(month._sum.costUsd || 0),
    last30dCalls: month._count,
  };
}

export type AIErrorKind =
  | "quota"
  | "auth"
  | "rate_limit"
  | "network"
  | "server"
  | "cap"
  | "no_transcription"
  | "unknown";

/**
 * Turn an OpenAI or Anthropic SDK error (or our own cap error) into something
 * Michael can act on. The generic "Failed to process message" told him
 * nothing when the account/connection was the problem.
 */
export function classifyAIError(error: unknown): {
  kind: AIErrorKind;
  userMessage: string;
} {
  const e = error as {
    name?: string;
    status?: number;
    code?: string | null;
    error?: {
      type?: string;
      code?: string | null;
      message?: string;
      error?: { type?: string; message?: string };
    };
    message?: string;
    capUsd?: number;
  };

  if (e?.name === "AISpendCapError") {
    return {
      kind: "cap",
      userMessage: `This month's AI spending cap ($${(e.capUsd ?? 0).toFixed(2)}) is used up. Raise it in Settings, or wait for next month.`,
    };
  }
  if (e?.name === "AITranscriptionUnavailableError") {
    return {
      kind: "no_transcription",
      userMessage:
        "Voice needs an OpenAI key (Claude has no speech-to-text). Type it instead, or add OPENAI_API_KEY.",
    };
  }

  // Anthropic errors carry a body of { type: "error", error: { type, message } }.
  const isAnthropic = e?.error?.type === "error" || Boolean(e?.error?.error);
  const provider = isAnthropic ? "Anthropic" : "OpenAI";
  const keyVar = isAnthropic ? "ANTHROPIC_API_KEY" : "OPENAI_API_KEY";
  const billing = isAnthropic ? "platform.claude.com → Billing" : "platform.openai.com → Billing";

  const code = e?.error?.code || e?.code || "";
  const type = e?.error?.error?.type || e?.error?.type || "";
  const msg = e?.error?.error?.message || e?.error?.message || e?.message || "";

  if (
    code === "insufficient_quota" ||
    /exceeded your current quota|credit balance is too low|spend limit/i.test(msg)
  ) {
    return {
      kind: "quota",
      userMessage: `${provider} balance or spend limit is used up. Top up at ${billing}, then retry.`,
    };
  }
  if (e?.status === 401 || type === "authentication_error") {
    return {
      kind: "auth",
      userMessage: `${provider} rejected the API key. Check ${keyVar} in Vercel → Settings → Environment Variables.`,
    };
  }
  if (e?.status === 429 || type === "rate_limit_error") {
    return {
      kind: "rate_limit",
      userMessage: `${provider} rate limit hit — wait a few seconds and retry.`,
    };
  }
  if ((e?.status && e.status >= 500) || type === "overloaded_error" || type === "api_error") {
    return {
      kind: "server",
      userMessage: `${provider} is having a moment (server error). Retry shortly.`,
    };
  }
  if (/fetch failed|ENOTFOUND|ECONNRE|ETIMEDOUT/i.test(msg)) {
    return {
      kind: "network",
      userMessage: `Couldn't reach ${provider} (network). Check connectivity and retry.`,
    };
  }
  return {
    kind: "unknown",
    userMessage: "AI request failed. Check Settings → AI status for diagnostics.",
  };
}

/** The older name, kept so existing callers read the same. */
export const classifyOpenAIError = classifyAIError;
