import { z } from "zod";
import { BLOG_STATUSES } from "@/lib/types";

export const TONES = ["professional", "friendly", "persuasive", "educational"] as const;
export const LENGTHS = ["short", "medium", "long"] as const;
export const INDUSTRIES = [
  "General SMEs",
  "Manufacturing",
  "Retail & e-commerce",
  "Healthcare & clinics",
  "Logistics & transport",
  "Professional services",
  "Hospitality & restaurants",
  "Real estate",
  "Education & training",
] as const;
export const LANGUAGES = ["English", "Hindi", "Marathi", "Spanish", "French", "German", "Arabic"] as const;

export const generateInputSchema = z.object({
  topic: z.string().trim().min(5, "Topic is too short").max(200),
  audience: z.string().trim().min(2).max(120),
  industry: z.string().trim().min(2).max(80),
  tone: z.enum(TONES),
  length: z.enum(LENGTHS),
  language: z.string().trim().min(2).max(40),
  keywords: z.array(z.string().trim().min(1).max(40)).max(10),
});
export type GenerateInput = z.infer<typeof generateInputSchema>;

export const generateRequestSchema = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("full"), input: generateInputSchema }),
  z.object({
    mode: z.literal("section"),
    input: generateInputSchema,
    sectionHeading: z.string().trim().min(2).max(200),
    currentContent: z.string().min(20).max(60_000),
    instructions: z.string().trim().max(500).optional(),
  }),
]);

// The client sends at most CHAT_HISTORY_LIMIT messages. Assistant replies can be long (up to ~4k tokens),
// so they get a higher cap than what a user can type.
export const CHAT_HISTORY_LIMIT = 20;
export const CHAT_USER_MAX = 8_000;

export const chatRequestSchema = z.object({
  messages: z
    .array(
      z.discriminatedUnion("role", [
        z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(CHAT_USER_MAX) }),
        z.object({ role: z.literal("assistant"), content: z.string().trim().min(1).max(30_000) }),
      ]),
    )
    .min(1)
    .max(CHAT_HISTORY_LIMIT),
});

export const saveBlogSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().max(100),
  meta_description: z.string().trim().max(300),
  tags: z.array(z.string().trim().min(1).max(40)).max(12),
  content_md: z.string().min(1).max(100_000),
  seo_score: z.number().int().min(0).max(100).nullable(),
});

export const createBlogSchema = saveBlogSchema.extend({ input: generateInputSchema });

export const statusSchema = z.enum(BLOG_STATUSES);
