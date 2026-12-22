"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { whatsappLink, WhatsAppIcon } from "@/components/whatsapp";
import { postAndStream } from "@/lib/stream-client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import type { ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CHAT_HISTORY_LIMIT, CHAT_USER_MAX } from "@/lib/validation";

const WELCOME: ChatMessage = {
  role: "assistant",
  content:
    "Hi! 👋 I'm the BlogForge assistant. I can suggest blog topics, improve a draft, or explain how AI automation helps small and medium businesses. What would you like to do?",
};

const SUGGESTIONS = [
  "Why do SMEs need AI automation?",
  "Suggest 5 blog titles for a manufacturing SME",
  "How do I generate and publish a blog here?",
  "Which business tasks are easiest to automate first?",
];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const historyLoaded = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Load saved history for signed-in users the first time the panel opens.
  async function loadHistory() {
    if (historyLoaded.current || !isSupabaseConfigured) return;
    historyLoaded.current = true;
    const supabase = createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    // Newest 40, shown oldest first.
    const { data } = await supabase
      .from("chat_messages")
      .select("role, content")
      .order("created_at", { ascending: false })
      .limit(40);
    if (data?.length) {
      const saved = (data as ChatMessage[]).reverse();
      setMessages((prev) => (prev.length === 1 ? [WELCOME, ...saved] : prev));
    }
  }

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || streaming) return;

    setError(null);
    setInput("");
    const history = [...messages, { role: "user" as const, content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      // The welcome message is UI only; the API needs the conversation to start with the user.
      // Send only the recent context; the API caps the history length.
      const payload = history.filter((m) => m !== WELCOME && m.content.trim()).slice(-CHAT_HISTORY_LIMIT);
      await postAndStream(
        "/api/chat",
        { messages: payload },
        (reply) =>
          setMessages((prev) => [...prev.slice(0, -1), { role: "assistant", content: reply }]),
        controller.signal,
      );
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setMessages((prev) => (prev.at(-1)?.content ? prev : prev.slice(0, -1)));
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }

  function reset() {
    abortRef.current?.abort();
    setMessages([WELCOME]);
    setError(null);
  }

  const wa = whatsappLink("Hi! I have a question about BlogForge AI.");
  const showSuggestions = messages.length === 1;

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Chat assistant"
          className="fixed inset-0 z-50 flex flex-col bg-card sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[min(640px,calc(100vh-8rem))] sm:w-[400px] sm:rounded-2xl sm:border sm:shadow-2xl"
        >
          <div className="flex items-center gap-3 border-b px-4 py-3">
            <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
              <Bot className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">BlogForge assistant</p>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-2 rounded-full bg-success" aria-hidden /> Online, replies instantly
              </p>
            </div>
            <Button variant="ghost" size="icon" aria-label="Start a new conversation" onClick={reset}>
              <RotateCcw />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Close chat" onClick={() => setOpen(false)}>
              <X />
            </Button>
          </div>

          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                    m.role === "user"
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "rounded-bl-sm bg-muted",
                  )}
                >
                  {m.role === "assistant" ? (
                    m.content ? (
                      <Markdown className="prose-sm prose-p:my-1.5 prose-ul:my-1.5 prose-li:my-0.5">{m.content}</Markdown>
                    ) : (
                      <TypingDots />
                    )
                  ) : (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  )}
                </div>
              </div>
            ))}

            {showSuggestions && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="cursor-pointer rounded-full border bg-card px-3 py-1.5 text-left text-xs transition-colors hover:border-primary hover:text-primary"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">
                {error}
              </p>
            )}
          </div>

          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="mx-4 mb-2 flex items-center justify-center gap-2 rounded-lg bg-whatsapp/10 px-3 py-2 text-xs font-medium text-success hover:bg-whatsapp/20"
            >
              <WhatsAppIcon className="size-4" /> Prefer a human? Message us on WhatsApp
            </a>
          )}

          <form
            className="flex items-end gap-2 border-t p-3"
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
          >
            <label htmlFor="chat-input" className="sr-only">
              Message
            </label>
            <textarea
              id="chat-input"
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              maxLength={CHAT_USER_MAX}
              placeholder="Ask about blogs or AI automation…"
              className="max-h-32 min-h-10 flex-1 resize-none rounded-lg border bg-background px-3 py-2 text-sm focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
            <Button type="submit" size="icon" aria-label="Send message" disabled={!input.trim() || streaming}>
              <Send />
            </Button>
          </form>
        </div>
      )}

      <button
        onClick={() => {
          setOpen((v) => !v);
          void loadHistory();
        }}
        aria-label={open ? "Close chat assistant" : "Open chat assistant"}
        aria-expanded={open}
        className={cn(
          "fixed bottom-5 right-5 z-50 grid size-14 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:scale-105 sm:right-6",
          open && "hidden sm:grid",
        )}
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </button>
    </>
  );
}

function TypingDots() {
  return (
    <span className="flex items-center gap-1 py-1" aria-label="Assistant is typing">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-2 animate-bounce rounded-full bg-muted-foreground/60"
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </span>
  );
}
