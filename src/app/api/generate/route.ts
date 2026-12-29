import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { generateSite } from "@/lib/ai/generate";
import { guardPrompt } from "@/lib/safety/prompt-guard";
import { rateLimit } from "@/lib/safety/rate-limit";
import { assertUsageAvailable, recordUsage } from "@/lib/usage";
import { costMicros } from "@/lib/cost";
import { llmConfig } from "@/lib/env";
import { trackServer } from "@/lib/analytics/server";
import { ANALYTICS_EVENTS } from "@/lib/analytics/events";
import { getVisibleProject } from "@/lib/projects";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const limited = rateLimit(`generate:${user.id}`, 12, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${limited.retryAfterSec}s.` },
      { status: 429 },
    );
  }

  const usage = await assertUsageAvailable(user);
  if (!usage.ok) {
    await trackServer(user.id, ANALYTICS_EVENTS.paywall, {
      plan: user.plan,
      used: usage.used,
      limit: usage.limit,
    });
    return NextResponse.json(
      { error: usage.error, paywall: true, used: usage.used, limit: usage.limit },
      { status: 402 },
    );
  }

  const body = (await request.json()) as {
    prompt?: string;
    currentHtml?: string;
    templateId?: string;
    projectId?: string;
  };
  const guarded = guardPrompt(body.prompt);
  if (!guarded.ok) {
    return NextResponse.json({ error: guarded.error }, { status: 400 });
  }

  if (body.projectId) {
    const project = await getVisibleProject(user, body.projectId);
    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
  }

  try {
    const result = await generateSite({
      prompt: guarded.prompt,
      currentHtml: body.currentHtml,
      templateId: body.templateId,
    });
    const prices = llmConfig();
    const micros = costMicros(
      {
        promptTokens: result.promptTokens,
        completionTokens: result.completionTokens,
      },
      prices,
    );
    await recordUsage({
      userId: user.id,
      projectId: body.projectId,
      kind: body.currentHtml ? "edit" : "generate",
      model: result.model,
      promptTokens: result.promptTokens,
      completionTokens: result.completionTokens,
      costMicros: micros,
    });
    await trackServer(user.id, ANALYTICS_EVENTS.generate, {
      mocked: result.mocked,
      templateId: body.templateId || null,
      edit: Boolean(body.currentHtml),
    });
    return NextResponse.json({
      html: result.html,
      model: result.model,
      mocked: result.mocked,
      usage: {
        promptTokens: result.promptTokens,
        completionTokens: result.completionTokens,
        costMicros: micros,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "The model failed to return a usable page.",
      },
      { status: 502 },
    );
  }
}
