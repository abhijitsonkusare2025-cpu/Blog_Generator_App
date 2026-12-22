"use client";

import { AlertTriangle, CheckCircle2, Clock, FileText, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Analysis } from "@/lib/analysis";
import { cn } from "@/lib/utils";

function scoreColor(score: number) {
  if (score >= 75) return "text-success";
  if (score >= 50) return "text-warning";
  return "text-danger";
}

function Ring({ value, label }: { value: number; label: string }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center">
      <div className={cn("relative size-16", scoreColor(value))}>
        <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden>
          <circle cx="32" cy="32" r={r} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="6" />
          <circle
            cx="32"
            cy="32"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c - (c * value) / 100}
            className="transition-[stroke-dashoffset] duration-700"
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center text-lg font-bold">{value}</span>
      </div>
      <span className="mt-1 text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

export function CrossCheckPanel({ analysis, className }: { analysis: Analysis; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Cross-check</CardTitle>
        <p className="text-xs text-muted-foreground">Review these before you approve or publish.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex justify-around">
          <Ring value={analysis.seoScore} label="SEO score" />
          <Ring value={analysis.readability} label={analysis.readabilityLabel} />
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
            <FileText className="size-4 text-muted-foreground" aria-hidden /> {analysis.words} words
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
            <Clock className="size-4 text-muted-foreground" aria-hidden /> {analysis.readingMinutes} min read
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold">SEO checks</h3>
          <ul className="space-y-2">
            {analysis.checks.map((c) => (
              <li key={c.label} className="flex items-start gap-2 text-sm">
                {c.ok ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="Passed" />
                ) : (
                  <XCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-label="Needs work" />
                )}
                <span>
                  <span className="font-medium">{c.label}</span>
                  <span className="block text-xs text-muted-foreground">{c.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <AlertTriangle className="size-4 text-warning" aria-hidden /> Claims to verify ({analysis.claims.length})
          </h3>
          {analysis.claims.length === 0 ? (
            <p className="text-xs text-muted-foreground">No numbers, statistics or cited studies found.</p>
          ) : (
            <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {analysis.claims.map((claim) => (
                <li key={claim} className="rounded-lg border-l-2 border-warning bg-warning/10 px-3 py-2 text-xs leading-relaxed">
                  {claim}
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
