import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { Skeleton } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { WhatsAppIcon, WhatsAppLink } from "@/components/whatsapp";
import { getPublishedBlog } from "@/lib/public-blogs";
import { cn, formatDate, siteUrl } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getPublishedBlog(slug);
  if (!blog) return { title: "Blog not found" };

  const description = blog.meta_description ?? undefined;
  return {
    title: blog.title,
    description,
    keywords: [...blog.keywords, ...blog.tags],
    alternates: { canonical: `${siteUrl()}/blog/${blog.slug}` },
    openGraph: {
      type: "article",
      title: blog.title,
      description,
      url: `${siteUrl()}/blog/${blog.slug}`,
      publishedTime: blog.published_at ?? undefined,
      tags: blog.tags,
    },
    twitter: { card: "summary_large_image", title: blog.title, description },
  };
}

export default function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const blog = await getPublishedBlog(slug);
  if (!blog) notFound();

  const words = blog.content_md.split(/\s+/).filter(Boolean).length;
  // Drop the H1 from the body; it's rendered in the header below.
  const body = blog.content_md.replace(/^#\s+.+\n+/, "");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.meta_description,
    datePublished: blog.published_at,
    dateModified: blog.updated_at,
    keywords: blog.tags.join(", "),
    mainEntityOfPage: `${siteUrl()}/blog/${blog.slug}`,
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> Home
      </Link>

      <header className="mt-6 border-b pb-8">
        {blog.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {blog.tags.map((t) => (
              <li key={t} className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                {t}
              </li>
            ))}
          </ul>
        )}
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{blog.title}</h1>
        {blog.meta_description && <p className="mt-4 text-lg text-muted-foreground">{blog.meta_description}</p>}
        <p className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
          {blog.published_at && <time dateTime={blog.published_at}>{formatDate(blog.published_at)}</time>}
          <span aria-hidden>·</span>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden /> {Math.max(1, Math.round(words / 200))} min read
          </span>
        </p>
      </header>

      <Markdown className="prose-lg mt-8">{body}</Markdown>

      <aside className="mt-12 rounded-2xl border bg-muted/50 p-6 text-center sm:p-8">
        <h2 className="text-xl font-semibold">Thinking about AI automation for your business?</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Ask our assistant (bottom right) or talk to the team on WhatsApp.
        </p>
        <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
          <WhatsAppLink className={cn(buttonVariants(), "bg-whatsapp text-white hover:bg-whatsapp/90")}>
            <WhatsAppIcon className="size-4" /> Message on WhatsApp
          </WhatsAppLink>
          <Link href="/dashboard/new" className={buttonVariants({ variant: "outline" })}>
            Generate your own blog
          </Link>
        </div>
      </aside>
    </article>
  );
}

function ArticleSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-16 sm:px-6">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-6 w-2/3" />
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="h-4 w-full" />
      ))}
    </div>
  );
}
