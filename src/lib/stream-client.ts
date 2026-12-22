"use client";

const ERROR_MARKER = "[[error]]";

/**
 * POSTs JSON and reads a plain-text streamed response, calling onText with the
 * accumulated text. Throws an Error with a user-facing message on failure.
 */
export async function postAndStream(
  url: string,
  body: unknown,
  onText: (text: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok || !res.body) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error ?? `Request failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    const errorAt = text.indexOf(ERROR_MARKER);
    if (errorAt !== -1) {
      onText(text.slice(0, errorAt).trimEnd());
      throw new Error(text.slice(errorAt + ERROR_MARKER.length).trim());
    }
    onText(text);
  }

  return text;
}
