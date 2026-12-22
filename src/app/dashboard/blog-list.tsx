"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, FileText, Plus, Search } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/form";
import { BLOG_STATUSES, STATUS_LABELS, type Blog, type BlogStatus } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

type Filter = "all" | BlogStatus;

export function BlogList({ blogs }: { blogs: Blog[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: blogs.length, draft: 0, in_review: 0, approved: 0, rejected: 0, published: 0 };
    for (const b of blogs) c[b.status] += 1;
    return c;
  }, [blogs]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogs.filter(
      (b) =>
        (filter === "all" || b.status === filter) &&
        (!q || b.title.toLowerCase().includes(q) || b.topic.toLowerCase().includes(q) || b.tags.some((t) => t.toLowerCase().includes(q))),
    );
  }, [blogs, filter, query]);

  if (blogs.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-3 p-12 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-accent text-accent-foreground">
          <FileText className="size-7" aria-hidden />
        </span>
        <h2 className="text-lg font-semibold">No blogs yet</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Generate your first post on AI automation for small and medium businesses. It takes about a minute.
        </p>
        <Link href="/dashboard/new" className={buttonVariants()}>
          <Plus /> Generate a blog
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total" value={counts.all} />
        <StatCard label="In review" value={counts.in_review} />
        <StatCard label="Approved" value={counts.approved} />
        <StatCard label="Published" value={counts.published} />
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
          {(["all", ...BLOG_STATUSES] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={cn(
                "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                filter === f ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
              )}
            >
              {f === "all" ? "All" : STATUS_LABELS[f]} <span className="opacity-70">({counts[f]})</span>
            </button>
          ))}
        </div>
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            aria-label="Search blogs"
            placeholder="Search title, topic or tag"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">No blogs match your filters.</Card>
      ) : (
        <ul className="grid gap-3">
          {visible.map((b) => (
            <li key={b.id}>
              <Card className="group flex flex-col gap-3 p-5 transition-colors hover:border-primary/50 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={b.status} />
                    {b.seo_score !== null && (
                      <span className="text-xs text-muted-foreground">SEO {b.seo_score}/100</span>
                    )}
                    <span className="text-xs text-muted-foreground">Updated {formatDate(b.updated_at)}</span>
                  </div>
                  <Link
                    href={`/dashboard/blogs/${b.id}`}
                    className="mt-1.5 block truncate font-semibold group-hover:text-primary"
                  >
                    {b.title}
                  </Link>
                  <p className="mt-0.5 truncate text-sm text-muted-foreground">
                    {b.industry} · {b.tone} · {b.length}
                  </p>
                </div>
                <div className="flex gap-2">
                  {b.status === "published" && (
                    <Link
                      href={`/blog/${b.slug}`}
                      target="_blank"
                      className={buttonVariants({ variant: "ghost", size: "sm" })}
                    >
                      <ExternalLink /> View
                    </Link>
                  )}
                  <Link href={`/dashboard/blogs/${b.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                    Open
                  </Link>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </Card>
  );
}
