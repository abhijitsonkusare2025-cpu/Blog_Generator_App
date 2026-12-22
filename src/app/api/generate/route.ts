import { aiConfigProblem, streamText, BLOG_MODEL } from "@/lib/ai/anthropic";
import { BLOG_SYSTEM, buildBlogPrompt, buildSectionPrompt } from "@/lib/ai/prompts";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getUser } from "@/lib/supabase/server";
import { generateRequestSchema } from "@/lib/validation";

export const maxDuration = 300;

export async function POST(request: Request) {
  const user = await getUser();
  if (isSupabaseConfigured && !user) {
    return Response.json({ error: "Please sign in to generate blogs." }, { status: 401 });
  }

  const body: unknown = await request.json().catch(() => null);
  if (body === null || typeof body !== "object") {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }
  const parsed = generateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
  }

  // Only real generation attempts count toward the limit (not invalid input or a misconfigured key).
  const configProblem = aiConfigProblem();
  if (configProblem) return Response.json({ error: configProblem }, { status: 503 });

  const limit = rateLimit(`generate:${user?.id ?? clientKey(request)}`, 10, 60 * 60 * 1000);
  if (!limit.ok) {
    return Response.json(
      { error: `Generation limit reached. Try again in ${Math.ceil(limit.retryAfter / 60)} minutes.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const data = parsed.data;
  const prompt =
    data.mode === "full"
      ? buildBlogPrompt(data.input)
      : buildSectionPrompt(data.input, data.sectionHeading, data.currentContent, data.instructions);

  return streamText({
    model: BLOG_MODEL,
    max_tokens: data.mode === "full" ? 32_000 : 8_000,
    output_config: { effort: "medium" },
    system: BLOG_SYSTEM,
    messages: [{ role: "user", content: prompt }],
  });
}
