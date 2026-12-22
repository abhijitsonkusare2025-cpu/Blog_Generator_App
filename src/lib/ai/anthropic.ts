import "server-only";
import Anthropic from "@anthropic-ai/sdk";

export const BLOG_MODEL = process.env.BLOG_MODEL || "claude-opus-5-5";
export const CHAT_MODEL = process.env.CHAT_MODEL || "claude-sonnet-5-5";

// Server-side refusal fallbacks: if the model declines, the API retries on a
// suitable fallback model inside the same call.
export const FALLBACK_BETA = "server-side-fallback-2026-07-01";

let client: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  // Credentials come from ANTHROPIC_API_KEY (or an `ant auth login` profile locally).
  client ??= new Anthropic();
  return client;
}

/**
 * A user-facing problem with the API key, checked before calling the API, or null when it looks usable.
 * A key that is clearly not an Anthropic key is never sent to the API.
 */
export function aiConfigProblem(): string | null {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  if (!key) {
    return process.env.NODE_ENV === "production"
      ? "The AI service is not set up yet: ANTHROPIC_API_KEY is missing on the server."
      : null; // Locally the SDK can also use an `ant auth login` profile.
  }
  if (!key.startsWith("sk-ant-")) {
    return "ANTHROPIC_API_KEY is not an Anthropic API key (those start with sk-ant-). Create one at console.anthropic.com.";
  }
  return null;
}

type StreamParams = Parameters<Anthropic["beta"]["messages"]["stream"]>[0];

/**
 * Streams a Claude response to the browser as plain text chunks.
 * `onComplete` receives the full text once the stream ends (for persisting).
 */
export function streamText(
  params: Omit<StreamParams, "betas" | "fallbacks">,
  onComplete?: (fullText: string) => Promise<void>,
): Response {
  const problem = aiConfigProblem();
  if (problem) {
    console.error(`[ai] ${problem}`);
    return Response.json({ error: problem }, { status: 503 });
  }

  const encoder = new TextEncoder();

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let full = "";
      try {
        const stream = getAnthropic().beta.messages.stream({
          ...params,
          betas: [FALLBACK_BETA],
          fallbacks: "default",
        });

        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            full += event.delta.text;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }

        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          const note = "\n\n_Sorry, I can't help with that request. Please try rephrasing it._";
          full += note;
          controller.enqueue(encoder.encode(note));
        } else if (final.stop_reason === "max_tokens") {
          const note = "\n\n_The response was cut off because it reached the length limit._";
          controller.enqueue(encoder.encode(note));
        }

        if (onComplete && full.trim()) await onComplete(full);
      } catch (error) {
        console.error("[ai] stream failed:", error);
        controller.enqueue(encoder.encode(`\n\n[[error]] ${describeError(error)}`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function describeError(error: unknown): string {
  if (error instanceof Anthropic.AuthenticationError) {
    return "The AI service rejected the API key. Check ANTHROPIC_API_KEY on the server.";
  }
  if (error instanceof Anthropic.PermissionDeniedError) {
    return "This API key can't use the AI model. Check your Anthropic plan and billing.";
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return "Could not connect to the AI service. Please try again in a moment.";
  }
  if (error instanceof Anthropic.RateLimitError) {
    return "The AI service is busy right now. Please try again in a minute.";
  }
  if (error instanceof Anthropic.BadRequestError) {
    return "The AI service rejected the request. Please adjust your input and try again.";
  }
  if (error instanceof Anthropic.APIError) {
    return `The AI service returned an error (${error.status ?? "unknown"}). Please try again.`;
  }
  if (error instanceof Anthropic.AnthropicError) {
    return "The AI service is not set up: ANTHROPIC_API_KEY is missing on the server.";
  }
  return "Something went wrong while generating. Please try again.";
}
