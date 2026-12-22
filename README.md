# BlogForge AI: blog generator

Generate, review and publish SEO-ready blog posts on **AI services automation in small and medium-scale industries**. Built with Next.js, Supabase and Claude, and deployed on Vercel.

## Features
- **AI blog generation**: topic, audience, industry, tone, length, language and SEO keywords. The post streams in live.
- **Review and cross-check**: SEO score, readability, word count and reading time, plus a list of claims and numbers to verify.
- **Editor**: Markdown with a split live preview, regenerate a single section, export as Markdown or HTML, or download.
- **Workflow**: draft → in review → approved → published (or rejected with a comment), with review comments and version history (compare and restore).
- **Public blog pages** at `/blog/[slug]` with SEO metadata and JSON-LD.
- **Chat assistant** on every page, with history saved for signed-in users.
- **WhatsApp** click-to-chat button, plus links in the footer, the chat panel and the landing page.
- Light and dark mode, responsive layout, keyboard and screen-reader friendly.

## Local setup
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and fill it in:
   - `ANTHROPIC_API_KEY`: from https://platform.claude.com
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`: from Supabase → Project Settings → API
   - `NEXT_PUBLIC_WHATSAPP_NUMBER`: international format, digits only (e.g. `919876543210`)
   - `NEXT_PUBLIC_SITE_URL`: `http://localhost:3000` locally, your domain in production
3. Create the database: in the Supabase SQL editor, run `supabase/migrations/0001_init.sql` (or run `supabase db push` with the Supabase CLI).
4. In Supabase → Authentication:
   - add `http://localhost:3000/auth/callback` (and your production URL) to the allowed redirect URLs
   - optional: enable the Google provider
5. Start the app: `npm run dev`

Without the Supabase variables, the generator and chat still work, but sign-in and saving are turned off.

## Deploy to Vercel
1. Import the GitHub repo in Vercel.
2. Add the same environment variables in Project → Settings → Environment Variables.
3. Deploy, then add `https://<your-domain>/auth/callback` to Supabase's redirect URLs.

## Scripts
- `npm run dev`: start the development server
- `npm run build`: build for production
- `npm run lint`: run the linter
