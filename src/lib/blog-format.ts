import { slugify } from "@/lib/utils";

export type ParsedBlog = {
  title: string;
  meta_description: string;
  slug: string;
  tags: string[];
  content_md: string;
};

/** Splits the generated text into front matter fields and the Markdown body. */
export function parseGeneratedBlog(raw: string): ParsedBlog {
  const text = raw.replace(/^﻿/, "").trimStart();
  const match = text.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);

  const fields: Record<string, string> = {};
  let body = text;

  if (match) {
    body = text.slice(match[0].length);
    for (const line of match[1].split("\n")) {
      const idx = line.indexOf(":");
      if (idx > 0) {
        const key = line.slice(0, idx).trim().toLowerCase();
        fields[key] = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      }
    }
  }

  const h1 = body.match(/^#\s+(.+)$/m)?.[1]?.trim();
  const title = fields.title || h1 || "Untitled blog";

  return {
    title,
    meta_description: fields.meta_description || "",
    slug: slugify(fields.slug || title),
    tags: (fields.tags || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8),
    content_md: body.trim(),
  };
}

/** Text that is still inside the front matter while streaming. */
export function stripFrontMatterForPreview(raw: string): string {
  const text = raw.trimStart();
  if (!text.startsWith("---")) return text;
  const end = text.indexOf("\n---", 3);
  if (end === -1) return "";
  return text.slice(end + 4).trimStart();
}

export type Section = { heading: string; level: number };

export function listSections(markdown: string): Section[] {
  const sections: Section[] = [];
  let inCode = false;
  for (const line of markdown.split("\n")) {
    if (line.trim().startsWith("```")) inCode = !inCode;
    if (inCode) continue;
    const m = line.match(/^(#{2,3})\s+(.+)$/);
    if (m) sections.push({ heading: line.trim(), level: m[1].length });
  }
  return sections;
}

/** Replaces the section starting at `heading` (until the next heading of the same or higher level). */
export function replaceSection(markdown: string, heading: string, replacement: string): string {
  const lines = markdown.split("\n");
  const start = lines.findIndex((l) => l.trim() === heading.trim());
  if (start === -1) return markdown;

  const level = heading.match(/^#+/)?.[0].length ?? 2;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s/);
    if (m && m[1].length <= level) {
      end = i;
      break;
    }
  }

  const cleaned = replacement.trim().split("\n");
  return [...lines.slice(0, start), ...cleaned, "", ...lines.slice(end)].join("\n").replace(/\n{3,}/g, "\n\n");
}
