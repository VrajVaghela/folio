import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { trackServer } from "@/lib/analytics/server";
import { ANALYTICS_EVENTS } from "@/lib/analytics/events";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json()) as { score?: number };
  const score = Number(body.score);
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    return NextResponse.json({ error: "Score must be 1 to 5." }, { status: 400 });
  }
  await trackServer(user.id, ANALYTICS_EVENTS.survey, { score });
  return NextResponse.json({ ok: true });
}
