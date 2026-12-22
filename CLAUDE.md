# Blog Generator App

AI-powered blog generator. Client users generate blog posts, review and cross-check them, then publish them.
Primary topic: **AI services automation in small and medium-scale industries (SMEs): why it is required.**

> Status: MVP built (app name in the UI: **BlogForge AI**). See "Project structure" below.

@AGENTS.md

## Stack
- **Framework:** Next.js 16 (App Router, TypeScript, Server Components by default). Cache Components is on: any read of cookies/params must sit inside `<Suspense>`. Auth/session refresh lives in `src/proxy.ts` (Next 16 renamed middleware to proxy).
- **Backend/DB/Auth/Storage:** Supabase (Postgres, Auth, Row Level Security, Storage for images)
- **AI:** Claude via the Anthropic SDK (`@anthropic-ai/sdk`), called only from server code (Route Handlers / Server Actions)
  - Blog generation: `claude-opus-5-5`; chatbot: `claude-sonnet-5-5` (faster, cheaper)
- **Styling/UI:** Tailwind CSS v4 + shadcn-style components written by hand in `src/components/ui` (cva + `cn`), lucide-react icons, `motion` (Framer Motion) for subtle animation, next-themes for dark mode, sonner for toasts
- **Deploy:** Vercel (preview deploys per branch, env vars set in the Vercel dashboard)

## Core rules
- It is a **blog** generator. Never call it a "block" generator in code, UI or docs.
- Secrets (`ANTHROPIC_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) are server-only. Never prefix them with `NEXT_PUBLIC_`, never commit `.env*`.
- Enable RLS on every Supabase table; users can only read and write their own drafts.
- Stream AI responses to the UI; never block the page on a full generation.
- Validate all input with Zod on the server. Rate-limit the generation and chat endpoints.
- Use Supabase migrations (`supabase/migrations`) for schema changes; never edit the production DB by hand.
- Keep components small and typed; no `any`.

## Features

### 1. Blog generation
- Form: topic (prefilled with the SME AI-automation topic), target audience (SME owners, managers), industry (manufacturing, retail, healthcare, logistics, services...), tone (professional / friendly / persuasive), length (short ~600 / medium ~1200 / long ~2000 words), language, keywords for SEO.
- Output structure: SEO title, meta description, slug, intro, H2/H3 sections, conclusion, call to action, FAQ, suggested tags.
- Live streaming preview while it generates.
- Regenerate a single section, or the whole post.

### 2. Review and cross-check (the client verifies each blog)
- Rich text / Markdown editor for the generated draft.
- Status flow: `draft` -> `in_review` -> `approved` -> `published` (and `rejected` with comments).
- Cross-check panel: word count, reading time, SEO score (keyword use, title/meta length, headings), readability score, and a list of factual claims/statistics flagged for the user to verify.
- Version history: every regeneration or edit saves a version; compare and restore.
- Export: copy as Markdown/HTML, download.

### 3. Default topic content guide: AI automation for SMEs
Generated posts on this topic should cover:
- **Why it is required:** labour cost pressure, skills shortage, competing with larger firms, customer expectations for 24/7 fast responses, reducing manual errors, scaling without proportional hiring.
- **Use cases:** customer-support chatbots, WhatsApp/email automation, invoicing and accounting, inventory and demand forecasting, lead generation and CRM follow-ups, HR and payroll, document processing, predictive maintenance in manufacturing, marketing content.
- **Benefits:** time and cost savings, ROI examples, productivity, better decisions from data.
- **Challenges:** cost, data quality and privacy, staff training, choosing vendors, change management.
- **Getting started roadmap:** identify repetitive tasks -> start with one pilot -> measure -> scale.
- Any statistics must be flagged for verification; never invent sources.

### 4. AI chatbot
- Floating chat widget on every page (bottom-right), opens a panel; full-page view on mobile.
- Helps users: brainstorm topics, refine outlines, edit sections, explain AI automation for SMEs, and navigate the app.
- Streaming replies, typing indicator, suggested quick-reply chips, chat history saved per user in Supabase.
- System prompt scopes it to blog writing and the SME AI-automation domain.

### 5. WhatsApp contact
- Floating WhatsApp button (stacked above the chat widget) linking to `https://wa.me/<number>?text=<prefilled message>`.
- Number comes from `NEXT_PUBLIC_WHATSAPP_NUMBER`. Also shown on the contact section and footer.
- Click-to-chat only; no WhatsApp Business API.

### 6. Auth and dashboard
- Supabase Auth (email + Google). Dashboard lists the user's blogs with status filters, search, and quick actions.
- Public blog page per published post (`/blog/[slug]`) with SEO metadata and Open Graph images.

## UI / UX
- Clean, modern, professional look; consistent design tokens (colors, spacing, radius) in Tailwind config.
- Light and dark mode.
- Fully responsive, mobile-first.
- Accessible: semantic HTML, keyboard navigation, visible focus, WCAG AA contrast, aria labels on icon buttons.
- Loading skeletons, empty states, toast notifications for success/error, clear error messages.
- Landing page: hero explaining the product, a "Why AI automation for SMEs" section, features, how it works (3 steps), testimonials, CTA, contact (WhatsApp + chatbot).
- Smooth but restrained animations; respect `prefers-reduced-motion`.

## Suggested data model (Supabase)
- `profiles` (id -> auth.users, name, company, industry)
- `blogs` (id, user_id, title, slug, topic, audience, industry, tone, length, content_md, meta_description, tags, status, seo_score, created_at, updated_at, published_at)
- `blog_versions` (id, blog_id, content_md, created_at, note)
- `review_comments` (id, blog_id, user_id, comment, created_at)
- `chat_messages` (id, user_id, role, content, created_at)

## Environment variables
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only)
- `ANTHROPIC_API_KEY` (server only)
- `NEXT_PUBLIC_WHATSAPP_NUMBER` (international format, digits only)
- `NEXT_PUBLIC_SITE_URL`

## Project structure
- `src/app/(site)/` public pages: landing (`page.tsx`), `login`, `blog/[slug]` (public post)
- `src/app/dashboard/` signed-in area: blog list, `new` (generator), `blogs/[id]` (editor + review), `actions.ts` (server actions)
- `src/app/api/generate`, `src/app/api/chat` streaming Claude route handlers
- `src/lib/ai/` Claude client, streaming helper, prompts (SME topic guide lives in `prompts.ts`)
- `src/lib/analysis.ts` cross-check (SEO score, readability, claims to verify); `src/lib/blog-format.ts` parsing and section replace
- `src/lib/supabase/` browser/server clients; `supabase/migrations/` schema + RLS
- `src/components/chat/chat-widget.tsx` chatbot; `src/components/whatsapp.tsx` WhatsApp button/links
- Without Supabase env vars the app still runs: generator and chat work, saving and sign-in are off.

## Workflow
- Run `npm run lint` and `npm run build` before considering a task done.
- Test generation, review flow, chatbot and the WhatsApp link on mobile and desktop before deploying.
