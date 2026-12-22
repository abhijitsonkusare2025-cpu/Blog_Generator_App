import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";
import type { Blog } from "@/lib/types";

export const BLOGS_TAG = "blogs";

/** Published blog by slug, read anonymously (RLS allows reading published posts) and cached. */
export async function getPublishedBlog(slug: string): Promise<Blog | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(BLOGS_TAG, `blog-${slug}`);

  if (!isSupabaseConfigured) return null;
  const supabase = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } });
  const { data } = await supabase
    .from("blogs")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return (data as Blog | null) ?? null;
}
