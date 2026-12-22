import { streamText, CHAT_MODEL } from "@/lib/ai/anthropic";
import { CHAT_SYSTEM } from "@/lib/ai/prompts";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { createClient, getUser } from "@/lib/supabase/server";
import { chatRequestSchema } from "@/lib/validation";

export const maxDuration = 120;

export async function POST(request: Request) {
  const user = await getUser();

  const limit = rateLimit(`chat:${user?.id ?? clientKey(request)}`, user ? 60 : 20, 60 * 60 * 1000);
  if (!limit.ok) {
    return Response.json(
      { error: "You've sent a lot of messages. Please wait a bit, or message us on WhatsApp." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const parsed = chatRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid message" }, { status: 400 });
  }

  // The API requires the conversation to start with a user turn.
  const messages = parsed.data.messages.slice(-20);
  while (messages.length && messages[0].role !== "user") messages.shift();
  const last = messages.at(-1);
  if (!last || last.role !== "user") {
    return Response.json({ error: "Invalid message" }, { status: 400 });
  }

  return streamText(
    {
      model: CHAT_MODEL,
      max_tokens: 4_000,
      output_config: { effort: "low" },
      system: CHAT_SYSTEM,
      messages,
    },
    user
      ? async (reply) => {
          const supabase = await createClient();
          await supabase.from("chat_messages").insert([
            { user_id: user.id, role: "user", content: last.content },
            { user_id: user.id, role: "assistant", content: reply },
          ]);
        }
      : undefined,
  );
}
