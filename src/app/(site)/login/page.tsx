import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:py-24">
      <h1 className="text-center text-3xl font-bold tracking-tight">Welcome to BlogForge AI</h1>
      <p className="mt-2 text-center text-muted-foreground">Sign in to generate, review and publish blogs.</p>
      <Suspense fallback={<Skeleton className="mt-8 h-96" />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
