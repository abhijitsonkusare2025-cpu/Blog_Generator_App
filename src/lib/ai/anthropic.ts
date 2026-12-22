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

type StreamParams = Parameters<Anthropic["beta"]["messages"]["stream"]>[0];

/**
 * Streams a Claude response to the browser as plain text chunks.
 * `onComplete` receives the full text once the stream ends (for persisting).
 */
export function streamText(
  params: Omit<StreamParams, "betas" | "fallbacks">,
  onComplete?: (fullText: string) => Promise<void>,
): Response {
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
    return "The AI service is not configured. Set ANTHROPIC_API_KEY on the server.";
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
    return "Could not reach the AI service. Check that ANTHROPIC_API_KEY is set.";
  }
  return "Something went wrong while generating. Please try again.";
}
