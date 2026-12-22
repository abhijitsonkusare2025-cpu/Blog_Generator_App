import Link from "next/link";
import { Logo } from "@/components/logo";
import { WhatsAppIcon, WhatsAppLink } from "@/components/whatsapp";

export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            AI-written blogs on AI automation for small and medium-scale businesses, reviewed by you before they go live.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-2 text-sm">
          <Link href="/#why" className="text-muted-foreground hover:text-foreground">Why AI automation</Link>
          <Link href="/#features" className="text-muted-foreground hover:text-foreground">Features</Link>
          <Link href="/#how" className="text-muted-foreground hover:text-foreground">How it works</Link>
          <Link href="/dashboard" className="text-muted-foreground hover:text-foreground">Dashboard</Link>
          <Link href="/dashboard/new" className="text-muted-foreground hover:text-foreground">New blog</Link>
          <Link href="/login" className="text-muted-foreground hover:text-foreground">Sign in</Link>
        </nav>
        <div className="space-y-3 text-sm">
          <p className="font-medium">Talk to us</p>
          <p className="text-muted-foreground">Use the chat assistant at the bottom right, or message the team directly.</p>
          <WhatsAppLink className="inline-flex items-center gap-2 font-medium text-success hover:underline">
            <WhatsAppIcon className="size-4" /> Message us on WhatsApp
          </WhatsAppLink>
        </div>
      </div>
      <div className="border-t py-5 text-center text-xs text-muted-foreground">
        © BlogForge AI. All rights reserved.
      </div>
    </footer>
  );
}
