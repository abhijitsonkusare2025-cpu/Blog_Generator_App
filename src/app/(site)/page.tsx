import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bot,
  Boxes,
  CheckCircle2,
  Clock,
  FileSearch,
  Gauge,
  History,
  IndianRupee,
  MessageSquareText,
  PenLine,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wand2,
} from "lucide-react";
import { Reveal } from "@/components/landing/reveal";
import { buttonVariants } from "@/components/ui/button";
import { WhatsAppIcon, WhatsAppLink } from "@/components/whatsapp";
import { cn } from "@/lib/utils";

const WHY = [
  {
    icon: IndianRupee,
    title: "Rising labour costs",
    text: "Automating repetitive work like invoicing, data entry and follow-ups frees your team for work that grows revenue.",
  },
  {
    icon: Users,
    title: "Skills shortages",
    text: "AI tools fill gaps in support, marketing and admin when hiring specialists isn't realistic for a small team.",
  },
  {
    icon: Clock,
    title: "Customers expect 24/7 answers",
    text: "Chatbots and WhatsApp automation reply instantly at any hour, so leads don't go cold overnight.",
  },
  {
    icon: TrendingUp,
    title: "Competing with bigger firms",
    text: "Automation gives SMEs enterprise-level speed and consistency without enterprise-level budgets.",
  },
  {
    icon: ShieldCheck,
    title: "Fewer manual errors",
    text: "Automated workflows cut mistakes in orders, stock counts and billing that cost money and trust.",
  },
  {
    icon: Boxes,
    title: "Scale without matching headcount",
    text: "Handle more orders, customers and content as you grow, without hiring at the same rate.",
  },
];

const FEATURES = [
  {
    icon: Wand2,
    title: "AI blog generation",
    text: "Pick a topic, audience, industry, tone and length. Get a structured, SEO-ready post with FAQs in about a minute.",
  },
  {
    icon: FileSearch,
    title: "Cross-check before publishing",
    text: "SEO score, readability, word count and a list of claims and numbers to verify, so nothing goes live unchecked.",
  },
  {
    icon: PenLine,
    title: "Edit and regenerate sections",
    text: "Edit in Markdown with a live preview, or ask the AI to rewrite just one section.",
  },
  {
    icon: History,
    title: "Version history",
    text: "Every edit and regeneration is saved. Compare and restore earlier versions any time.",
  },
  {
    icon: BadgeCheck,
    title: "Review workflow",
    text: "Move posts from draft to in review, approved and published, with review comments along the way.",
  },
  {
    icon: MessageSquareText,
    title: "Chat assistant and WhatsApp",
    text: "Ask the built-in assistant for ideas and help, or reach the team directly on WhatsApp.",
  },
];

const STEPS = [
  { icon: Sparkles, title: "Describe your blog", text: "Choose the topic, audience, industry, tone and keywords." },
  { icon: Gauge, title: "Generate and cross-check", text: "Watch it write, then review SEO, readability and claims." },
  { icon: Rocket, title: "Approve and publish", text: "Approve the post and publish it to your public blog page." },
];

const USE_CASES = [
  "Customer-support chatbots",
  "WhatsApp and email follow-ups",
  "Invoicing and accounting",
  "Inventory and demand forecasting",
  "Lead generation and CRM",
  "HR and payroll",
  "Document processing",
  "Predictive maintenance",
];

const TESTIMONIALS = [
  {
    quote: "We went from one blog a month to one a week, and every post is checked before it goes out.",
    name: "Operations head",
    org: "Auto-parts manufacturer",
  },
  {
    quote: "The claims-to-verify list is my favourite part. I know exactly which numbers to double-check.",
    name: "Founder",
    org: "Logistics startup",
  },
  {
    quote: "Our customers ask about automation all the time. Now we have clear articles to send them.",
    name: "Marketing lead",
    org: "IT services firm",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklch,var(--primary)_18%,transparent),transparent)]"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="size-3.5 text-primary" aria-hidden /> AI blog generator for SMEs
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Blogs that explain why <span className="text-primary">AI automation</span> matters for your business
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground text-pretty">
              Generate SEO-ready articles on AI services automation for small and medium-scale industries. Review and
              cross-check every post, then publish with one click.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/dashboard/new" className={buttonVariants({ size: "lg" })}>
                Generate your first blog <ArrowRight aria-hidden />
              </Link>
              <Link href="/#how" className={buttonVariants({ size: "lg", variant: "outline" })}>
                See how it works
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {["SEO score and readability", "Claims to verify", "Version history"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-success" aria-hidden /> {t}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.15}>
            <HeroPreview />
          </Reveal>
        </div>
      </section>

      {/* Why */}
      <section id="why" className="scroll-mt-16 border-y bg-muted/40 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="The topic"
            title="Why small and medium businesses need AI automation"
            text="Every blog you generate is grounded in the real reasons SMEs are adopting AI, the practical use cases, the benefits and the honest challenges."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.05}>
                <div className="h-full rounded-xl border bg-card p-6 shadow-sm">
                  <span className="grid size-10 place-items-center rounded-lg bg-accent text-accent-foreground">
                    <item.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-12 rounded-xl border bg-card p-6 shadow-sm">
            <p className="flex items-center gap-2 font-semibold">
              <BarChart3 className="size-5 text-primary" aria-hidden /> Use cases your blogs can cover
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {USE_CASES.map((u) => (
                <li key={u} className="rounded-full bg-muted px-3 py-1.5 text-sm">
                  {u}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-16 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Features"
            title="Everything you need to go from idea to published post"
            text="Built for business owners and marketing teams who want quality content without spending days writing."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.05}>
                <div className="group h-full rounded-xl border bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md">
                  <span className="grid size-10 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <f.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-16 border-y bg-muted/40 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="How it works" title="Three steps to a published blog" />
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.08}>
                <li className="relative h-full rounded-xl border bg-card p-6 shadow-sm">
                  <span className="absolute right-5 top-4 text-4xl font-bold text-muted-foreground/20">{i + 1}</span>
                  <s.icon className="size-6 text-primary" aria-hidden />
                  <h3 className="mt-4 font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="What teams say" title="Made for busy SME teams" />
          <p className="mt-2 text-center text-xs text-muted-foreground">Sample feedback, shown for illustration.</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.org} delay={i * 0.08}>
                <figure className="h-full rounded-xl border bg-card p-6 shadow-sm">
                  <blockquote className="text-sm leading-relaxed">“{t.quote}”</blockquote>
                  <figcaption className="mt-4 text-sm">
                    <span className="font-semibold">{t.name}</span>
                    <span className="text-muted-foreground">, {t.org}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA + contact */}
      <section id="contact" className="scroll-mt-16 pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="overflow-hidden rounded-2xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12">
            <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Ready to publish your first AI automation blog?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl opacity-90">
              Generate a draft in about a minute. Questions first? Ask the chat assistant or message us on WhatsApp.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/dashboard/new"
                className={cn(buttonVariants({ size: "lg" }), "bg-white text-primary hover:bg-white/90")}
              >
                Start generating <ArrowRight aria-hidden />
              </Link>
              <WhatsAppLink
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "bg-whatsapp text-white hover:bg-whatsapp/90",
                )}
              >
                <WhatsAppIcon className="size-5" /> Message on WhatsApp
              </WhatsAppLink>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-muted-foreground text-pretty">{text}</p>}
    </Reveal>
  );
}

function HeroPreview() {
  return (
    <div className="relative">
      <div className="rounded-2xl border bg-card p-5 shadow-xl">
        <div className="flex items-center gap-1.5" aria-hidden>
          <span className="size-3 rounded-full bg-danger/70" />
          <span className="size-3 rounded-full bg-warning/70" />
          <span className="size-3 rounded-full bg-success/70" />
        </div>
        <div className="mt-5 space-y-3">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Generating…</p>
          <p className="text-lg font-semibold leading-snug">
            Why AI Automation Is No Longer Optional for Small Manufacturers
          </p>
          <div className="space-y-2" aria-hidden>
            <div className="h-2.5 w-full rounded bg-muted" />
            <div className="h-2.5 w-11/12 rounded bg-muted" />
            <div className="h-2.5 w-4/5 rounded bg-muted" />
          </div>
          <p className="pt-2 font-semibold">1. Labour costs keep rising</p>
          <div className="space-y-2" aria-hidden>
            <div className="h-2.5 w-full rounded bg-muted" />
            <div className="h-2.5 w-3/4 rounded bg-muted" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3 border-t pt-4 text-center">
          <Stat label="SEO score" value="85" />
          <Stat label="Readability" value="62" />
          <Stat label="To verify" value="3" />
        </div>
      </div>
      <div className="absolute -bottom-5 -left-4 hidden items-center gap-2 rounded-xl border bg-card px-4 py-3 text-sm shadow-lg sm:flex">
        <Bot className="size-4 text-primary" aria-hidden /> “Want a shorter intro?”
        <Send className="size-3.5 text-muted-foreground" aria-hidden />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xl font-bold text-primary">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
