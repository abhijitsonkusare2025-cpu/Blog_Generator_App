"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Loader2, RefreshCw, Save, Sparkles, Square, Wand2, X } from "lucide-react";
import { toast } from "sonner";
import { CrossCheckPanel } from "@/components/cross-check-panel";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form";
import { DEFAULT_TOPIC } from "@/lib/ai/prompts";
import { analyzeBlog } from "@/lib/analysis";
import { parseGeneratedBlog, stripFrontMatterForPreview } from "@/lib/blog-format";
import { postAndStream } from "@/lib/stream-client";
import { INDUSTRIES, LANGUAGES, LENGTHS, TONES, type GenerateInput } from "@/lib/validation";
import { createBlog } from "../actions";

const TOPIC_IDEAS = [
  DEFAULT_TOPIC,
  "How AI chatbots and WhatsApp automation help small businesses answer customers 24/7",
  "5 business processes every SME should automate with AI first",
  "AI for small manufacturers: predictive maintenance and inventory forecasting",
  "The real cost and ROI of AI automation for small and medium businesses",
];

const LENGTH_LABELS: Record<(typeof LENGTHS)[number], string> = {
  short: "Short (~600 words)",
  medium: "Medium (~1,200 words)",
  long: "Long (~2,000 words)",
};

export function Generator({ canSave }: { canSave: boolean }) {
  const router = useRouter();
  const [input, setInput] = useState<GenerateInput>({
    topic: DEFAULT_TOPIC,
    audience: "SME owners and managers",
    industry: INDUSTRIES[0],
    tone: "professional",
    length: "medium",
    language: "English",
    keywords: ["AI automation", "small business"],
  });
  const [keywordDraft, setKeywordDraft] = useState("");
  const [raw, setRaw] = useState("");
  const [status, setStatus] = useState<"idle" | "streaming" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const parsed = useMemo(() => (status === "done" ? parseGeneratedBlog(raw) : null), [raw, status]);
  const analysis = useMemo(
    () =>
      parsed
        ? analyzeBlog({
            title: parsed.title,
            metaDescription: parsed.meta_description,
            content: parsed.content_md,
            keywords: input.keywords,
          })
        : null,
    [parsed, input.keywords],
  );

  function update<K extends keyof GenerateInput>(key: K, value: GenerateInput[K]) {
    setInput((prev) => ({ ...prev, [key]: value }));
  }

  function addKeyword() {
    const k = keywordDraft.trim().replace(/,$/, "");
    if (k && !input.keywords.includes(k) && input.keywords.length < 10) update("keywords", [...input.keywords, k]);
    setKeywordDraft("");
  }

  async function generate() {
    setError(null);
    setRaw("");
    setStatus("streaming");
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      await postAndStream("/api/generate", { mode: "full", input }, setRaw, controller.signal);
      setStatus("done");
    } catch (err) {
      if (controller.signal.aborted) return; // stop() already kept the partial draft
      const message = err instanceof Error ? err.message : "Generation failed";
      setError(message);
      toast.error(message);
      setStatus("idle");
    }
  }

  function stop() {
    abortRef.current?.abort();
    setStatus("done");
  }

  async function save() {
    if (!parsed) return;
    setSaving(true);
    const result = await createBlog({
      title: parsed.title,
      slug: parsed.slug,
      meta_description: parsed.meta_description,
      tags: parsed.tags,
      content_md: parsed.content_md,
      seo_score: analysis?.seoScore ?? null,
      input,
    });
    setSaving(false);
    if (!result.ok) return toast.error(result.error);
    toast.success("Draft saved. Review it before publishing.");
    router.push(`/dashboard/blogs/${result.id}`);
  }

  async function copy() {
    if (!parsed) return;
    await navigator.clipboard.writeText(parsed.content_md);
    toast.success("Markdown copied");
  }

  const preview = status === "done" && parsed ? parsed.content_md : stripFrontMatterForPreview(raw);
  const busy = status === "streaming";

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <Card className="h-fit lg:sticky lg:top-24">
        <CardHeader>
          <CardTitle>Blog settings</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void generate();
            }}
          >
            <div>
              <Label htmlFor="topic">Topic</Label>
              <textarea
                id="topic"
                rows={3}
                required
                minLength={5}
                maxLength={200}
                value={input.topic}
                onChange={(e) => update("topic", e.target.value)}
                className="w-full rounded-lg border bg-card px-3 py-2 text-sm focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              />
              <details className="mt-1.5 text-xs">
                <summary className="cursor-pointer text-primary">Topic ideas</summary>
                <ul className="mt-2 space-y-1">
                  {TOPIC_IDEAS.map((t) => (
                    <li key={t}>
                      <button
                        type="button"
                        onClick={() => update("topic", t)}
                        className="cursor-pointer text-left text-muted-foreground hover:text-foreground"
                      >
                        • {t}
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            </div>

            <div>
              <Label htmlFor="audience">Target audience</Label>
              <Input id="audience" required value={input.audience} onChange={(e) => update("audience", e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="industry">Industry</Label>
                <Select id="industry" value={input.industry} onChange={(e) => update("industry", e.target.value)}>
                  {INDUSTRIES.map((i) => (
                    <option key={i}>{i}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="tone">Tone</Label>
                <Select
                  id="tone"
                  value={input.tone}
                  onChange={(e) => update("tone", e.target.value as GenerateInput["tone"])}
                >
                  {TONES.map((t) => (
                    <option key={t} value={t}>
                      {t[0].toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="length">Length</Label>
                <Select
                  id="length"
                  value={input.length}
                  onChange={(e) => update("length", e.target.value as GenerateInput["length"])}
                >
                  {LENGTHS.map((l) => (
                    <option key={l} value={l}>
                      {LENGTH_LABELS[l]}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="language">Language</Label>
                <Select id="language" value={input.language} onChange={(e) => update("language", e.target.value)}>
                  {LANGUAGES.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="keywords">SEO keywords</Label>
              <div className="flex flex-wrap gap-1.5 rounded-lg border bg-card p-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/40">
                {input.keywords.map((k) => (
                  <span key={k} className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-1 text-xs text-accent-foreground">
                    {k}
                    <button
                      type="button"
                      aria-label={`Remove ${k}`}
                      className="cursor-pointer"
                      onClick={() => update("keywords", input.keywords.filter((x) => x !== k))}
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
                <input
                  id="keywords"
                  value={keywordDraft}
                  onChange={(e) => setKeywordDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      addKeyword();
                    }
                  }}
                  onBlur={addKeyword}
                  placeholder={input.keywords.length ? "Add more…" : "Type and press Enter"}
                  className="min-w-24 flex-1 bg-transparent px-1 text-sm outline-none"
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">The first keyword is the focus keyword for SEO checks.</p>
            </div>

            {busy ? (
              <Button type="button" variant="outline" className="w-full" onClick={stop}>
                <Square /> Stop generating
              </Button>
            ) : (
              <Button type="submit" size="lg" className="w-full">
                {status === "done" ? <RefreshCw /> : <Wand2 />}
                {status === "done" ? "Generate again" : "Generate blog"}
              </Button>
            )}
          </form>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="min-h-[480px]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              {busy ? (
                <>
                  <Loader2 className="size-4 animate-spin text-primary" aria-hidden /> Writing your blog…
                </>
              ) : status === "done" ? (
                <>
                  <Sparkles className="size-4 text-primary" aria-hidden /> Draft ready, review it below
                </>
              ) : (
                "Preview"
              )}
            </div>
            {status === "done" && parsed && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={copy}>
                  <Copy /> Copy
                </Button>
                <Button size="sm" onClick={save} disabled={!canSave || saving} title={canSave ? undefined : "Connect Supabase to save"}>
                  {saving ? <Loader2 className="animate-spin" /> : <Save />} Save draft
                </Button>
              </div>
            )}
          </div>

          <div className="px-5 py-6 sm:px-8" aria-live="polite" aria-busy={busy}>
            {error && (
              <p role="alert" className="mb-4 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
                {error}
              </p>
            )}

            {status === "done" && parsed && (
              <div className="mb-6 rounded-lg bg-muted p-4 text-sm">
                <p className="font-semibold">{parsed.title}</p>
                {parsed.meta_description && <p className="mt-1 text-muted-foreground">{parsed.meta_description}</p>}
                {parsed.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {parsed.tags.map((t) => (
                      <span key={t} className="rounded-md bg-card px-2 py-0.5 text-xs">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
                {!canSave && (
                  <p className="mt-3 text-xs text-warning">Saving is off until Supabase is connected. You can copy the Markdown.</p>
                )}
              </div>
            )}

            {preview ? (
              <div className={busy ? "streaming-caret" : undefined}>
                <Markdown>{preview}</Markdown>
              </div>
            ) : busy ? (
              <div className="space-y-3" aria-label="Preparing">
                {[100, 92, 80, 96, 70].map((w, i) => (
                  <div key={i} className="h-3 animate-pulse rounded bg-muted" style={{ width: `${w}%` }} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-accent text-accent-foreground">
                  <Wand2 className="size-7" aria-hidden />
                </span>
                <p className="font-semibold">Your blog will appear here</p>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Adjust the settings on the left and click Generate. You&apos;ll see it being written live.
                </p>
              </div>
            )}
          </div>
        </Card>

        {analysis && <CrossCheckPanel analysis={analysis} />}
      </div>
    </div>
  );
}
