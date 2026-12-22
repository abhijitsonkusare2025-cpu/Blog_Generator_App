import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Blog, BlogVersion, ReviewComment } from "@/lib/types";
import { Editor } from "./editor";

export default function BlogEditorPage({ params }: PageProps<"/dashboard/blogs/[id]">) {
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <EditorLoader params={params} />
    </Suspense>
  );
}

async function EditorLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSupabaseConfigured || !/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const [blogRes, versionsRes, commentsRes] = await Promise.all([
    supabase.from("blogs").select("*").eq("id", id).maybeSingle(),
    supabase.from("blog_versions").select("*").eq("blog_id", id).order("created_at", { ascending: false }).limit(50),
    supabase.from("review_comments").select("*").eq("blog_id", id).order("created_at", { ascending: true }),
  ]);

  if (!blogRes.data) notFound();

  return (
    <Editor
      key={blogRes.data.updated_at}
      blog={blogRes.data as Blog}
      versions={(versionsRes.data ?? []) as BlogVersion[]}
      comments={(commentsRes.data ?? []) as ReviewComment[]}
    />
  );
}

function EditorSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-2/3" />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Skeleton className="h-[600px]" />
        <Skeleton className="h-[600px]" />
      </div>
    </div>
  );
}
