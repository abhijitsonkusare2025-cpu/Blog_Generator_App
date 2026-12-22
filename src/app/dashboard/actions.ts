"use server";

import { revalidatePath, updateTag } from "next/cache";
import { BLOGS_TAG } from "@/lib/public-blogs";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { BlogStatus } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { createBlogSchema, saveBlogSchema, statusSchema } from "@/lib/validation";

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

async function requireUser() {
  if (!isSupabaseConfigured) throw new Error("Saving needs Supabase. Add the Supabase env vars first.");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Please sign in again.");
  return { supabase, user: data.user };
}

function fail(error: unknown): { ok: false; error: string } {
  if (error instanceof z.ZodError) return { ok: false, error: error.issues[0]?.message ?? "Invalid data" };
  return { ok: false, error: error instanceof Error ? error.message : "Something went wrong" };
}

const uuid = z.string().uuid();

export async function createBlog(raw: z.input<typeof createBlogSchema>): Promise<Result<{ id: string }>> {
  try {
    const data = createBlogSchema.parse(raw);
    const { supabase, user } = await requireUser();
    const base = slugify(data.slug || data.title) || "blog";

    for (let attempt = 0; attempt < 4; attempt++) {
      const slug = attempt === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 7)}`;
      const { data: row, error } = await supabase
        .from("blogs")
        .insert({
          user_id: user.id,
          title: data.title,
          slug,
          topic: data.input.topic,
          audience: data.input.audience,
          industry: data.input.industry,
          tone: data.input.tone,
          length: data.input.length,
          language: data.input.language,
          keywords: data.input.keywords,
          content_md: data.content_md,
          meta_description: data.meta_description,
          tags: data.tags,
          seo_score: data.seo_score,
        })
        .select("id")
        .single();

      if (error?.code === "23505") continue; // slug taken
      if (error) throw new Error(error.message);

      await supabase.from("blog_versions").insert({ blog_id: row.id, content_md: data.content_md, note: "Generated" });
      revalidatePath("/dashboard");
      return { ok: true, id: row.id };
    }
    throw new Error("Could not create a unique URL for this blog. Change the slug and try again.");
  } catch (error) {
    return fail(error);
  }
}

export async function saveBlog(
  id: string,
  raw: z.input<typeof saveBlogSchema>,
  note = "Edited",
): Promise<Result> {
  try {
    uuid.parse(id);
    const data = saveBlogSchema.parse(raw);
    const { supabase } = await requireUser();

    const { error } = await supabase
      .from("blogs")
      .update({ ...data, slug: slugify(data.slug || data.title) })
      .eq("id", id);
    if (error?.code === "23505") throw new Error("That URL slug is already used by another blog.");
    if (error) throw new Error(error.message);

    await supabase.from("blog_versions").insert({ blog_id: id, content_md: data.content_md, note: note.slice(0, 100) });
    updateTag(BLOGS_TAG);
    revalidatePath(`/dashboard/blogs/${id}`);
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

export async function setBlogStatus(id: string, status: BlogStatus, comment?: string): Promise<Result> {
  try {
    uuid.parse(id);
    const next = statusSchema.parse(status);
    const note = comment?.trim().slice(0, 2000);
    if (next === "rejected" && !note) throw new Error("Add a comment explaining what needs to change.");

    const { supabase, user } = await requireUser();
    const { data: blog, error } = await supabase
      .from("blogs")
      .update({ status: next, ...(next === "published" ? { published_at: new Date().toISOString() } : {}) })
      .eq("id", id)
      .select("slug")
      .single();
    if (error) throw new Error(error.message);

    if (note) {
      await supabase.from("review_comments").insert({ blog_id: id, user_id: user.id, comment: note });
    }

    updateTag(`blog-${blog.slug}`);
    revalidatePath(`/dashboard/blogs/${id}`);
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

export async function addComment(id: string, comment: string): Promise<Result> {
  try {
    uuid.parse(id);
    const text = z.string().trim().min(1, "Write a comment first").max(2000).parse(comment);
    const { supabase, user } = await requireUser();
    const { error } = await supabase.from("review_comments").insert({ blog_id: id, user_id: user.id, comment: text });
    if (error) throw new Error(error.message);
    revalidatePath(`/dashboard/blogs/${id}`);
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteBlog(id: string): Promise<Result> {
  try {
    uuid.parse(id);
    const { supabase } = await requireUser();
    const { error } = await supabase.from("blogs").delete().eq("id", id);
    if (error) throw new Error(error.message);
    updateTag(BLOGS_TAG);
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}
