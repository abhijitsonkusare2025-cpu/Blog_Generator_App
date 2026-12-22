import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Database, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Blog } from "@/lib/types";
import { BlogList } from "./blog-list";

export const metadata: Metadata = { title: "My blogs" };

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My blogs</h1>
          <p className="text-sm text-muted-foreground">Generate, review and publish your posts.</p>
        </div>
        <Link href="/dashboard/new" className={buttonVariants()}>
          <Plus /> New blog
        </Link>
      </div>

      {isSupabaseConfigured ? (
        <Suspense fallback={<ListSkeleton />}>
          <Blogs />
        </Suspense>
      ) : (
        <SetupNotice />
      )}
    </div>
  );
}

async function Blogs() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blogs")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(200);

  if (error) {
    return (
      <Card className="p-6 text-sm text-danger" role="alert">
        Could not load your blogs: {error.message}. Did you run the database migration?
      </Card>
    );
  }
  return <BlogList blogs={(data ?? []) as Blog[]} />;
}

function ListSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-10 w-full max-w-md" />
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-24 w-full" />
      ))}
    </div>
  );
}

function SetupNotice() {
  return (
    <Card className="flex flex-col items-center gap-3 p-10 text-center">
      <Database className="size-10 text-muted-foreground" aria-hidden />
      <h2 className="text-lg font-semibold">Connect Supabase to save blogs</h2>
      <p className="max-w-md text-sm text-muted-foreground">
        Add your Supabase URL and anon key to <code>.env.local</code> and run the migration in{" "}
        <code>supabase/migrations</code>. Until then you can still generate and copy blogs.
      </p>
      <Link href="/dashboard/new" className={buttonVariants()}>
        Try the generator
      </Link>
    </Card>
  );
}
