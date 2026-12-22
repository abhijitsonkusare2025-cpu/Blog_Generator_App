export type Check = { label: string; ok: boolean; detail: string };

export type Analysis = {
  words: number;
  readingMinutes: number;
  h2: number;
  h3: number;
  seoScore: number;
  readability: number;
  readabilityLabel: string;
  checks: Check[];
  claims: string[];
};

function plainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^#+\s+/gm, "")
    .replace(/[*_>#|-]/g, " ");
}

function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const groups = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 1);
}

function readabilityLabel(score: number): string {
  if (score >= 70) return "Easy to read";
  if (score >= 50) return "Fairly easy";
  if (score >= 30) return "Difficult";
  return "Very difficult";
}

const CLAIM_PATTERN =
  /(\d+(\.\d+)?\s?%|\$\s?\d|₹\s?\d|\b\d{1,3}(,\d{3})+\b|\b(19|20)\d{2}\b|\b\d+(\.\d+)?\s?(x|times|million|billion|lakh|crore)\b|according to|studies show|study|research|survey|report(s|ed)?\b|statistic)/i;

export function analyzeBlog(input: {
  title: string;
  metaDescription: string;
  content: string;
  keywords: string[];
}): Analysis {
  const text = plainText(input.content);
  const wordsList = text.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w));
  const words = wordsList.length;
  const sentences = text.split(/[.!?]+\s/).filter((s) => s.trim().split(/\s+/).length > 2);
  const syllables = wordsList.reduce((sum, w) => sum + countSyllables(w), 0);

  const flesch =
    words && sentences.length
      ? 206.835 - 1.015 * (words / sentences.length) - 84.6 * (syllables / words)
      : 0;
  const readability = Math.round(Math.max(0, Math.min(100, flesch)));

  const h2 = (input.content.match(/^##\s/gm) ?? []).length;
  const h3 = (input.content.match(/^###\s/gm) ?? []).length;

  const keyword = input.keywords[0]?.toLowerCase().trim();
  const lowerText = text.toLowerCase();
  const firstParagraph =
    input.content
      .split(/\n\s*\n/)
      .find((p) => p.trim() && !p.trim().startsWith("#"))
      ?.toLowerCase() ?? "";
  const keywordHits = keyword ? lowerText.split(keyword).length - 1 : 0;
  const density = keyword && words ? (keywordHits * keyword.split(/\s+/).length * 100) / words : 0;

  const titleLen = input.title.trim().length;
  const metaLen = input.metaDescription.trim().length;

  const checks: Check[] = [
    {
      label: "Title length",
      ok: titleLen >= 30 && titleLen <= 65,
      detail: `${titleLen} characters (aim for 30-65)`,
    },
    {
      label: "Meta description",
      ok: metaLen >= 120 && metaLen <= 160,
      detail: `${metaLen} characters (aim for 120-160)`,
    },
    {
      label: "Keyword in title",
      ok: Boolean(keyword && input.title.toLowerCase().includes(keyword)),
      detail: keyword ? `"${keyword}"` : "Add a focus keyword",
    },
    {
      label: "Keyword in introduction",
      ok: Boolean(keyword && firstParagraph.includes(keyword)),
      detail: keyword ? "Mention it in the first paragraph" : "Add a focus keyword",
    },
    {
      label: "Keyword density",
      ok: density >= 0.5 && density <= 2.5,
      detail: keyword ? `${density.toFixed(1)}% (aim for 0.5-2.5%)` : "Add a focus keyword",
    },
    { label: "Section headings", ok: h2 >= 3, detail: `${h2} H2 and ${h3} H3 headings (aim for 3+ H2)` },
    { label: "Length", ok: words >= 600, detail: `${words} words (aim for 600+)` },
  ];

  const weights = [15, 15, 15, 10, 15, 15, 15];
  const seoScore = checks.reduce((sum, c, i) => sum + (c.ok ? weights[i] : 0), 0);

  const claims = Array.from(
    new Set(
      input.content
        .replace(/^#+.*$/gm, "")
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.replace(/[*_`>]/g, "").trim())
        .filter((s) => s.length > 20 && (CLAIM_PATTERN.test(s) || s.includes("[verify]"))),
    ),
  ).slice(0, 15);

  return {
    words,
    readingMinutes: Math.max(1, Math.round(words / 200)),
    h2,
    h3,
    seoScore,
    readability,
    readabilityLabel: readabilityLabel(readability),
    checks,
    claims,
  };
}
