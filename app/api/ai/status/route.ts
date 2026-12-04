import { NextResponse } from "next/server";
import {
  openai,
  hasOpenAIKey,
  CHAT_MODEL,
  COACH_MODEL,
  TRANSCRIBE_MODEL,
} from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { classifyOpenAIError, getAISpend } from "@/lib/ai-usage";
import {
  CLAUDE_CHAT_MODEL,
  CLAUDE_COACH_MODEL,
  getAnthropic,
  getMonthlyCapStatus,
  hasAnthropicKey,
  resolveEngine,
} from "@/lib/ai/engine";

export const maxDuration = 15;

/**
 * One-stop diagnostics: is the AI reachable, is the database reachable,
 * which models are configured, and what has AI usage cost lately.
 *
 * Note: OpenAI does not expose remaining account balance to API keys —
 * spend here is metered locally from per-call token usage at published
 * rates, and the billing link is where top-ups happen.
 */
function withDeadline<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

export async function GET() {
  // A diagnostics endpoint must never hang: every check races a deadline so
  // the response always arrives, reporting the slow dependency as down.
  const engine = await resolveEngine().catch(() => "openai" as const);
  const claude = engine === "anthropic";
  const [ai, db, spend, cap] = await Promise.all([
    withDeadline(claude ? checkAnthropic() : checkOpenAI(), 8_000, {
      ok: false,
      kind: "network" as const,
      detail: `${claude ? "Anthropic" : "OpenAI"} check timed out after 8s.`,
      latencyMs: 8_000,
    }),
    withDeadline(checkDatabase(), 8_000, {
      ok: false,
      detail: "Database check timed out after 8s.",
      latencyMs: 8_000,
    }),
    withDeadline(getAISpend().catch(() => null), 8_000, null),
    withDeadline(getMonthlyCapStatus().catch(() => null), 8_000, null),
  ]);

  return NextResponse.json({
    ai,
    db,
    engine,
    models: {
      chat: claude ? CLAUDE_CHAT_MODEL : CHAT_MODEL,
      coach: claude ? CLAUDE_COACH_MODEL : COACH_MODEL,
      // Speech-to-text is OpenAI-only on either engine.
      transcribe: hasOpenAIKey ? TRANSCRIBE_MODEL : "unavailable (needs an OpenAI key)",
    },
    spend,
    cap,
    billingUrl: claude
      ? "https://platform.claude.com/settings/billing"
      : "https://platform.openai.com/settings/organization/billing/overview",
    checkedAt: new Date().toISOString(),
  });
}

async function checkOpenAI() {
  if (!hasOpenAIKey) {
    return {
      ok: false,
      kind: "auth" as const,
      detail: "No OPENAI_API_KEY configured.",
      latencyMs: null,
    };
  }
  const t0 = Date.now();
  try {
    // models.list is free and fast — proves key validity + reachability.
    await openai.models.list({ timeout: 6_000, maxRetries: 0 });
    return { ok: true, kind: null, detail: "Connected", latencyMs: Date.now() - t0 };
  } catch (error) {
    const { kind, userMessage } = classifyOpenAIError(error);
    return { ok: false, kind, detail: userMessage, latencyMs: Date.now() - t0 };
  }
}

async function checkAnthropic() {
  if (!hasAnthropicKey) {
    return {
      ok: false,
      kind: "auth" as const,
      detail: "No ANTHROPIC_API_KEY configured.",
      latencyMs: null,
    };
  }
  const t0 = Date.now();
  try {
    // Listing models is free and fast — proves key validity + reachability.
    await getAnthropic().models.list({ limit: 1 }, { timeout: 6_000, maxRetries: 0 });
    return { ok: true, kind: null, detail: "Connected", latencyMs: Date.now() - t0 };
  } catch (error) {
    const { kind, userMessage } = classifyOpenAIError(error);
    return { ok: false, kind, detail: userMessage, latencyMs: Date.now() - t0 };
  }
}

async function checkDatabase() {
  const t0 = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { ok: true, detail: "Connected", latencyMs: Date.now() - t0 };
  } catch (error) {
    const msg = error instanceof Error ? error.message.split("\n")[0] : "unknown";
    return { ok: false, detail: `Database error: ${msg}`, latencyMs: Date.now() - t0 };
  }
}
