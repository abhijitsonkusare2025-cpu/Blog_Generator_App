"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Columns2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  History,
  Loader2,
  MessageSquare,
  PenLine,
  Rocket,
  Save,
  Send,
  ShieldCheck,
  Trash2,
  Undo2,
  Wand2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { CrossCheckPanel } from "@/components/cross-check-panel";
import { Markdown } from "@/components/markdown";
import { StatusBadge } from "@/components/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { analyzeBlog } from "@/lib/analysis";
import { listSections, replaceSection } from "@/lib/blog-format";
import { postAndStream } from "@/lib/stream-client";
import type { Blog, BlogStatus, BlogVersion, ReviewComment } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import type { GenerateInput } from "@/lib/validation";
import { addComment, deleteBlog, saveBlog, setBlogStatus } from "../../actions";

type View = "write" | "split" | "preview";
type SideTab = "check" | "versions" | "comments";

export function Editor({
  blog,
  versions,
  comments,
}: {
  blog: Blog;
  versions: BlogVersion[];
  comments: ReviewComment[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(blog.title);
  const [slug, setSlug] = useState(blog.slug);
  const [meta, setMeta] = useState(blog.meta_description ?? "");
  const [tags, setTags] = useState(blog.tags.join(", "));
  const [content, setContent] = useState(blog.content_md);
  const [view, setView] = useState<View>("split");
  const [side, setSide] = useState<SideTab>("check");
  const [saving, startSaving] = useTransition();
  const [statusPending, startStatus] = useTransition();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [regenOpen, setRegenOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  const dirty =
    title !== blog.title ||
    slug !== blog.slug ||
    meta !== (blog.meta_description ?? "") ||
    tags !== blog.tags.join(", ") ||
    content !== blog.content_md;

  const analysis = useMemo(
    () => analyzeBlog({ title, metaDescription: meta, content, keywords: blog.keywords }),
    [title, meta, content, blog.keywords],
  );

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  function save(note = "Edited") {
    startSaving(async () => {
      const result = await saveBlog(
        blog.id,
        {
          title,
          slug,
          meta_description: meta,
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
          content_md: content,
          seo_score: analysis.seoScore,
        },
        note,
      );
      if (!result.ok) return void toast.error(result.error);
      toast.success("Saved");
      router.refresh();
    });
  }

  // Ctrl/Cmd + S saves.
  const saveRef = useRef(save);
  useEffect(() => {
    // Nothing to save (or a save in flight): don't create an empty version.
    saveRef.current = dirty && !saving ? save : () => {};
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function changeStatus(next: BlogStatus, comment?: string) {
    if (dirty) return void toast.warning("Save your changes first.");
    startStatus(async () => {
      const result = await setBlogStatus(blog.id, next, comment);
      if (!result.ok) return void toast.error(result.error);
      toast.success(
        next === "published" ? "Published! Your blog is live." : `Moved to ${next.replace("_", " ")}`,
      );
      setRejectOpen(false);
      router.refresh();
    });
  }

  async function copyMarkdown() {
    await navigator.clipboard.writeText(content);
    toast.success("Markdown copied");
  }

  async function copyHtml() {
    const html = exportRef.current?.innerHTML ?? "";
    await navigator.clipboard.writeText(html);
    toast.success("HTML copied");
  }

  function download() {
    const blob = new Blob([`# ${title}\n\n${content.replace(/^#\s+.+\n+/, "")}`], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug || "blog"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function remove() {
    const result = await deleteBlog(blog.id);
    if (!result.ok) return void toast.error(result.error);
    toast.success("Blog deleted");
    router.push("/dashboard");
  }

  const generateInput: GenerateInput = {
    topic: blog.topic,
    audience: blog.audience ?? "SME owners and managers",
    industry: blog.industry ?? "General SMEs",
    tone: (blog.tone as GenerateInput["tone"]) ?? "professional",
    length: (blog.length as GenerateInput["length"]) ?? "medium",
    language: blog.language ?? "English",
    keywords: blog.keywords,
  };

  return (
    <div className="space-y-6">
      {/* Top bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <Link href="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" aria-hidden /> My blogs
          </Link>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">{title || "Untitled"}</h1>
            <StatusBadge status={blog.status} />
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {dirty ? <span className="text-warning">Unsaved changes</span> : `Saved ${formatDate(blog.updated_at)}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => save()} disabled={!dirty || saving} title="Save (Ctrl+S)">
            {saving ? <Loader2 className="animate-spin" /> : <Save />} Save
          </Button>
          <StatusActions
            status={blog.status}
            slug={blog.slug}
            pending={statusPending}
            onChange={changeStatus}
            onReject={() => setRejectOpen(true)}
          />
        </div>
      </div>

      {/* Workflow steps */}
      <WorkflowSteps status={blog.status} />

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        {/* Main column */}
        <div className="min-w-0 space-y-4">
          <Card className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="title">SEO title</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="meta">
                Meta description <span className="font-normal text-muted-foreground">({meta.length}/160)</span>
              </Label>
              <Textarea id="meta" rows={2} value={meta} onChange={(e) => setMeta(e.target.value)} maxLength={300} />
            </div>
            <div>
              <Label htmlFor="slug">URL slug</Label>
              <div className="flex items-center rounded-lg border bg-muted/50 pl-3 text-sm text-muted-foreground focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/40">
                /blog/
                <input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="h-10 min-w-0 flex-1 rounded-r-lg bg-card px-2 text-foreground outline-none"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="tags">Tags (comma separated)</Label>
              <Input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} />
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
              <div className="flex rounded-lg bg-muted p-1" role="tablist" aria-label="Editor view">
                {(
                  [
                    ["write", PenLine, "Write"],
                    ["split", Columns2, "Split"],
                    ["preview", Eye, "Preview"],
                  ] as const
                ).map(([v, Icon, label]) => (
                  <button
                    key={v}
                    role="tab"
                    aria-selected={view === v}
                    onClick={() => setView(v)}
                    className={cn(
                      "flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium",
                      view === v ? "bg-card shadow-sm" : "text-muted-foreground",
                      v === "split" && "hidden md:flex",
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden /> {label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1">
                <Button variant="ghost" size="sm" onClick={() => setRegenOpen(true)}>
                  <Wand2 /> Regenerate section
                </Button>
                <Button variant="ghost" size="sm" onClick={copyMarkdown} aria-label="Copy Markdown">
                  <Copy /> <span className="hidden sm:inline">Markdown</span>
                </Button>
                <Button variant="ghost" size="sm" onClick={copyHtml} aria-label="Copy HTML">
                  <FileCode2 /> <span className="hidden sm:inline">HTML</span>
                </Button>
                <Button variant="ghost" size="sm" onClick={download} aria-label="Download Markdown file">
                  <Download />
                </Button>
              </div>
            </div>

            <div className={cn("grid", view === "split" && "md:grid-cols-2 md:divide-x")}>
              {view !== "preview" && (
                <textarea
                  aria-label="Blog content (Markdown)"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  spellCheck
                  className={cn(
                    "min-h-[640px] w-full resize-y bg-card p-5 font-mono text-sm leading-relaxed outline-none",
                    view === "split" && "md:max-h-[75vh]",
                  )}
                />
              )}
              {view !== "write" && (
                <div className={cn("p-5 sm:p-8", view === "split" && "md:max-h-[75vh] md:overflow-y-auto")}>
                  <Markdown>{content}</Markdown>
                </div>
              )}
            </div>
            {/* Hidden render used for "Copy HTML". */}
            <div ref={exportRef} hidden>
              <Markdown>{content}</Markdown>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button variant="ghost" className="text-danger hover:bg-danger/10" onClick={() => setDeleteOpen(true)}>
              <Trash2 /> Delete blog
            </Button>
          </div>
        </div>

        {/* Side column */}
        <div className="space-y-4 xl:sticky xl:top-24 xl:h-fit">
          <div className="grid grid-cols-3 rounded-lg bg-muted p-1 text-xs font-medium" role="tablist" aria-label="Review panels">
            {(
              [
                ["check", ShieldCheck, "Cross-check"],
                ["versions", History, `Versions (${versions.length})`],
                ["comments", MessageSquare, `Comments (${comments.length})`],
              ] as const
            ).map(([t, Icon, label]) => (
              <button
                key={t}
                role="tab"
                aria-selected={side === t}
                onClick={() => setSide(t)}
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-1 rounded-md px-2 py-2",
                  side === t ? "bg-card shadow-sm" : "text-muted-foreground",
                )}
              >
                <Icon className="size-3.5 shrink-0" aria-hidden /> <span className="truncate">{label}</span>
              </button>
            ))}
          </div>

          {side === "check" && <CrossCheckPanel analysis={analysis} />}
          {side === "versions" && (
            <VersionsPanel
              versions={versions}
              current={content}
              onRestore={(v) => {
                setContent(v.content_md);
                toast.info("Version restored into the editor. Save to keep it.");
              }}
            />
          )}
          {side === "comments" && <CommentsPanel blogId={blog.id} comments={comments} />}
        </div>
      </div>

      <RejectModal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        pending={statusPending}
        onSubmit={(comment) => changeStatus("rejected", comment)}
      />

      <RegenerateModal
        open={regenOpen}
        onClose={() => setRegenOpen(false)}
        content={content}
        input={generateInput}
        onApply={(heading, section) => {
          setContent((c) => replaceSection(c, heading, section));
          setRegenOpen(false);
          toast.success("Section replaced. Review it, then save.");
        }}
      />

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete this blog?">
        <p className="text-sm text-muted-foreground">
          This permanently deletes &ldquo;{blog.title}&rdquo;, its versions and comments. This can&apos;t be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={remove}>
            <Trash2 /> Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function StatusActions({
  status,
  slug,
  pending,
  onChange,
  onReject,
}: {
  status: BlogStatus;
  slug: string;
  pending: boolean;
  onChange: (s: BlogStatus) => void;
  onReject: () => void;
}) {
  const spin = pending ? <Loader2 className="animate-spin" /> : null;
  switch (status) {
    case "draft":
    case "rejected":
      return (
        <Button onClick={() => onChange("in_review")} disabled={pending}>
          {spin ?? <Send />} Submit for review
        </Button>
      );
    case "in_review":
      return (
        <>
          <Button variant="outline" className="text-danger" onClick={onReject} disabled={pending}>
            <XCircle /> Reject
          </Button>
          <Button variant="success" onClick={() => onChange("approved")} disabled={pending}>
            {spin ?? <Check />} Approve
          </Button>
        </>
      );
    case "approved":
      return (
        <>
          <Button variant="outline" onClick={() => onChange("draft")} disabled={pending}>
            <Undo2 /> Back to draft
          </Button>
          <Button onClick={() => onChange("published")} disabled={pending}>
            {spin ?? <Rocket />} Publish
          </Button>
        </>
      );
    case "published":
      return (
        <>
          <Button variant="outline" onClick={() => onChange("draft")} disabled={pending}>
            <Undo2 /> Unpublish
          </Button>
          <Link href={`/blog/${slug}`} target="_blank" className={buttonVariants()}>
            <ExternalLink /> View live
          </Link>
        </>
      );
  }
}

const STEPS: { status: BlogStatus; label: string }[] = [
  { status: "draft", label: "Draft" },
  { status: "in_review", label: "In review" },
  { status: "approved", label: "Approved" },
  { status: "published", label: "Published" },
];

function WorkflowSteps({ status }: { status: BlogStatus }) {
  const current = status === "rejected" ? 0 : STEPS.findIndex((s) => s.status === status);
  return (
    <ol className="flex items-center gap-2 overflow-x-auto text-xs" aria-label="Review progress">
      {STEPS.map((s, i) => (
        <li key={s.status} className="flex items-center gap-2">
          <span
            className={cn(
              "flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 font-medium",
              i < current && "bg-success/15 text-success",
              i === current && "bg-primary text-primary-foreground",
              i > current && "bg-muted text-muted-foreground",
            )}
            aria-current={i === current ? "step" : undefined}
          >
            {i < current && <Check className="size-3" aria-hidden />} {s.label}
          </span>
          {i < STEPS.length - 1 && <span className="h-px w-6 bg-border" aria-hidden />}
        </li>
      ))}
      {status === "rejected" && (
        <li className="ml-2 whitespace-nowrap rounded-full bg-danger/15 px-3 py-1 font-medium text-danger">
          Changes requested
        </li>
      )}
    </ol>
  );
}

function VersionsPanel({
  versions,
  current,
  onRestore,
}: {
  versions: BlogVersion[];
  current: string;
  onRestore: (v: BlogVersion) => void;
}) {
  const [compare, setCompare] = useState<BlogVersion | null>(null);

  if (versions.length === 0) {
    return <Card className="p-6 text-center text-sm text-muted-foreground">No saved versions yet.</Card>;
  }

  return (
    <Card className="divide-y">
      {versions.map((v, i) => {
        const words = v.content_md.split(/\s+/).filter(Boolean).length;
        return (
          <div key={v.id} className="flex items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {v.note ?? "Saved"} {i === 0 && <span className="text-xs text-success">(latest)</span>}
              </p>
              <p className="text-xs text-muted-foreground">
                {new Date(v.created_at).toLocaleString()} · {words} words
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setCompare(v)}>
              Compare
            </Button>
            <Button variant="outline" size="sm" onClick={() => onRestore(v)} disabled={v.content_md === current}>
              Restore
            </Button>
          </div>
        );
      })}

      <Modal open={compare !== null} onClose={() => setCompare(null)} title="Compare versions" className="max-w-6xl">
        {compare && (
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {compare.note ?? "Version"} · {new Date(compare.created_at).toLocaleString()}
              </p>
              <Markdown className="prose-sm">{compare.content_md}</Markdown>
            </div>
            <div className="md:border-l md:pl-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-primary">Current editor</p>
              <Markdown className="prose-sm">{current}</Markdown>
            </div>
            <div className="md:col-span-2 flex justify-end gap-2 border-t pt-4">
              <Button variant="outline" onClick={() => setCompare(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  onRestore(compare);
                  setCompare(null);
                }}
              >
                Restore this version
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </Card>
  );
}

function CommentsPanel({ blogId, comments }: { blogId: string; comments: ReviewComment[] }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const result = await addComment(blogId, text);
      if (!result.ok) return void toast.error(result.error);
      setText("");
      router.refresh();
    });
  }

  return (
    <Card className="p-4">
      {comments.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">No review comments yet.</p>
      ) : (
        <ul className="mb-4 max-h-96 space-y-3 overflow-y-auto">
          {comments.map((c) => (
            <li key={c.id} className="rounded-lg bg-muted p-3 text-sm">
              <p className="whitespace-pre-wrap">{c.comment}</p>
              <p className="mt-1 text-xs text-muted-foreground">{new Date(c.created_at).toLocaleString()}</p>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="space-y-2">
        <Label htmlFor="comment" className="sr-only">
          Add a comment
        </Label>
        <Textarea
          id="comment"
          rows={3}
          placeholder="Add a review note…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
        />
        <Button type="submit" size="sm" disabled={!text.trim() || pending} className="w-full">
          {pending ? <Loader2 className="animate-spin" /> : <MessageSquare />} Add comment
        </Button>
      </form>
    </Card>
  );
}

function RejectModal({
  open,
  onClose,
  pending,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  pending: boolean;
  onSubmit: (comment: string) => void;
}) {
  const [text, setText] = useState("");
  return (
    <Modal open={open} onClose={onClose} title="Request changes">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(text);
        }}
        className="space-y-4"
      >
        <div>
          <Label htmlFor="reject-comment">What needs to change?</Label>
          <Textarea
            id="reject-comment"
            rows={4}
            required
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. Verify the cost figures in section 3 and add a manufacturing example."
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" disabled={!text.trim() || pending}>
            {pending && <Loader2 className="animate-spin" />} Reject with comment
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function RegenerateModal({
  open,
  onClose,
  content,
  input,
  onApply,
}: {
  open: boolean;
  onClose: () => void;
  content: string;
  input: GenerateInput;
  onApply: (heading: string, section: string) => void;
}) {
  const sections = useMemo(() => listSections(content), [content]);
  const [heading, setHeading] = useState("");
  const [instructions, setInstructions] = useState("");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  // The chosen heading may disappear after edits; fall back to the first section.
  const selected = sections.some((s) => s.heading === heading) ? heading : (sections[0]?.heading ?? "");

  async function run() {
    setBusy(true);
    setResult("");
    try {
      await postAndStream(
        "/api/generate",
        { mode: "section", input, sectionHeading: selected, currentContent: content, instructions: instructions || undefined },
        setResult,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not regenerate");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Regenerate a section" className="max-w-3xl">
      {sections.length === 0 ? (
        <p className="text-sm text-muted-foreground">Add H2 or H3 headings (## or ###) to regenerate sections.</p>
      ) : (
        <div className="space-y-4">
          <div>
            <Label htmlFor="section">Section</Label>
            <Select id="section" value={selected} onChange={(e) => setHeading(e.target.value)}>
              {sections.map((s) => (
                <option key={s.heading} value={s.heading}>
                  {s.level === 3 ? "   ↳ " : ""}
                  {s.heading.replace(/^#+\s*/, "")}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="instructions">Instructions (optional)</Label>
            <Input
              id="instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g. Make it shorter and add a retail example"
              maxLength={500}
            />
          </div>
          <Button onClick={run} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Wand2 />} {result ? "Try again" : "Regenerate"}
          </Button>

          {result && (
            <div className="rounded-lg border bg-muted/40 p-4">
              <div className={busy ? "streaming-caret" : undefined}>
                <Markdown className="prose-sm">{result}</Markdown>
              </div>
            </div>
          )}

          {result && !busy && (
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={onClose}>
                Discard
              </Button>
              <Button onClick={() => onApply(selected, result)}>
                <Check /> Replace section
              </Button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
