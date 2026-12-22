import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Generator } from "./generator";

export const metadata: Metadata = { title: "New blog" };

export default function NewBlogPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Generate a new blog</h1>
        <p className="text-sm text-muted-foreground">
          Describe the post you want. The topic is pre-filled with AI automation for small and medium businesses.
        </p>
      </div>
      <Generator canSave={isSupabaseConfigured} />
    </div>
  );
}
