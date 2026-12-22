import type { GenerateInput } from "@/lib/validation";

export const DEFAULT_TOPIC =
  "AI services automation in small and medium-scale industries: why it is required";

const LENGTH_WORDS = { short: 600, medium: 1200, long: 2000 } as const;

const SME_GUIDE = `When the topic is AI automation for small and medium-scale industries (SMEs), cover:
- Why it is required: labour cost pressure, skills shortages, competing with larger firms, customers expecting fast 24/7 responses, reducing manual errors, scaling without hiring at the same rate.
- Practical use cases: customer-support chatbots, WhatsApp and email automation, invoicing and accounting, inventory and demand forecasting, lead generation and CRM follow-ups, HR and payroll, document processing, predictive maintenance in manufacturing, marketing content.
- Benefits: time and cost savings, return on investment, productivity, better decisions from data.
- Challenges, honestly: upfront cost, data quality and privacy, staff training, choosing vendors, change management.
- A getting-started roadmap: identify repetitive tasks, start with one pilot, measure results, then scale.`;

export const BLOG_SYSTEM = `You are an expert B2B content writer who writes clear, practical, well-structured blog posts for business owners and managers.

Writing rules:
- Write for the stated audience in plain language. Explain any technical term the first time you use it.
- Use concrete, realistic examples relevant to the stated industry.
- Use Markdown: one H1 title, H2 sections, H3 subsections where useful, short paragraphs, bullet lists where they help.
- Never invent statistics, studies, quotes or sources. If a number would help, write it as an illustrative example ("for example, a shop that spends 10 hours a week on invoices...") or mark it with "[verify]" so the editor can check it.
- Weave the SEO keywords in naturally; never stuff them.

${SME_GUIDE}`;

export function buildBlogPrompt(input: GenerateInput): string {
  const words = LENGTH_WORDS[input.length];
  const keywords = input.keywords.length ? input.keywords.join(", ") : "choose 3-5 relevant keywords";
  return `Write a complete blog post.

Topic: ${input.topic}
Target audience: ${input.audience}
Industry focus: ${input.industry}
Tone: ${input.tone}
Length: about ${words} words
Language: ${input.language}
SEO keywords: ${keywords}

Output format, exactly:
1. A front matter block first:
---
title: <SEO title, 50-60 characters>
meta_description: <140-160 characters>
slug: <lowercase-words-joined-by-hyphens>
tags: <4-6 comma-separated tags>
---
2. Then the post in Markdown: an H1 title, an introduction, H2/H3 sections, a conclusion, a call to action, and a "## Frequently Asked Questions" section with 3-5 questions as H3 headings.

Output only the front matter and the post, with nothing before or after.`;
}

export function buildSectionPrompt(
  input: GenerateInput,
  sectionHeading: string,
  currentContent: string,
  instructions?: string,
): string {
  return `Here is a blog post draft (topic: ${input.topic}; audience: ${input.audience}; tone: ${input.tone}; language: ${input.language}):

<draft>
${currentContent}
</draft>

Rewrite only the section headed "${sectionHeading}" so it is clearer, more useful and more specific, keeping it consistent with the rest of the post.${instructions ? `\nExtra instructions from the editor: ${instructions}` : ""}

Output only the rewritten section in Markdown, starting with its heading line exactly as "${sectionHeading}". No front matter, no commentary.`;
}

export const CHAT_SYSTEM = `You are the friendly assistant inside BlogForge AI, an app that helps small and medium-scale businesses generate, review and publish blog posts with AI.

You help users:
- brainstorm blog topics and titles, refine outlines, and improve or shorten sections they paste in;
- understand AI services automation for small and medium-scale industries: why it is needed, use cases, benefits, costs, challenges and how to start;
- use the app: "New blog" generates a post from a topic, audience, industry, tone and length; the editor lets them edit, run the cross-check (SEO, readability, claims to verify), move it through draft -> in review -> approved -> published, view versions and export; the green WhatsApp button reaches the team directly.

Keep replies short and practical (a few sentences or a short list) unless the user asks for a full draft. Use Markdown lists when helpful. Never invent statistics or sources. If a question is outside blogging, content marketing or AI automation for businesses, say briefly that you focus on those topics and suggest messaging the team on WhatsApp.

${SME_GUIDE}`;
