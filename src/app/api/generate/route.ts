import { streamText, BLOG_MODEL } from "@/lib/ai/anthropic";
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

  const limit = rateLimit(`generate:${user?.id ?? clientKey(request)}`, 10, 60 * 60 * 1000);
  if (!limit.ok) {
    return Response.json(
      { error: `Generation limit reached. Try again in ${Math.ceil(limit.retryAfter / 60)} minutes.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const parsed = generateRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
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
