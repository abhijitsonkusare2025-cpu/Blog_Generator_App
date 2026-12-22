export const BLOG_STATUSES = ["draft", "in_review", "approved", "rejected", "published"] as const;
export type BlogStatus = (typeof BLOG_STATUSES)[number];

export const STATUS_LABELS: Record<BlogStatus, string> = {
  draft: "Draft",
  in_review: "In review",
  approved: "Approved",
  rejected: "Rejected",
  published: "Published",
};

export type Blog = {
  id: string;
  user_id: string;
  title: string;
  slug: string;
  topic: string;
  audience: string | null;
  industry: string | null;
  tone: string | null;
  length: string | null;
  language: string | null;
  keywords: string[];
  content_md: string;
  meta_description: string | null;
  tags: string[];
  status: BlogStatus;
  seo_score: number | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

export type BlogVersion = {
  id: string;
  blog_id: string;
  content_md: string;
  note: string | null;
  created_at: string;
};

export type ReviewComment = {
  id: string;
  blog_id: string;
  user_id: string;
  comment: string;
  created_at: string;
};

export type ChatRole = "user" | "assistant";
export type ChatMessage = { role: ChatRole; content: string };
