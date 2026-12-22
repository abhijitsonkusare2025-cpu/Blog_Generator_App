import Link from "next/link";
import { Sparkles } from "lucide-react";

export const APP_NAME = "BlogForge AI";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight" aria-label={`${APP_NAME} home`}>
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Sparkles className="size-4" aria-hidden />
      </span>
      <span>{APP_NAME}</span>
    </Link>
  );
}
