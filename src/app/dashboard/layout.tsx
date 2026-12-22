import Link from "next/link";
import { Suspense } from "react";
import { FileText, LogOut, Plus } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { Button, buttonVariants } from "@/components/ui/button";
import { getUser } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Logo />
          <nav aria-label="Dashboard" className="ml-4 hidden items-center gap-1 text-sm sm:flex">
            <Link href="/dashboard" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              <FileText /> My blogs
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/dashboard/new" className={cn(buttonVariants({ size: "sm" }))}>
              <Plus /> <span className="hidden sm:inline">New blog</span>
            </Link>
            <ThemeToggle />
            <Suspense fallback={null}>
              <UserMenu />
            </Suspense>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </>
  );
}

async function UserMenu() {
  const user = await getUser();
  if (!user) return null;
  return (
    <div className="flex items-center gap-2">
      <span
        className="hidden max-w-48 truncate text-sm text-muted-foreground md:inline"
        title={user.email ?? undefined}
      >
        {user.email}
      </span>
      <form action="/auth/signout" method="post">
        <Button type="submit" variant="ghost" size="icon" aria-label="Sign out">
          <LogOut />
        </Button>
      </form>
    </div>
  );
}
