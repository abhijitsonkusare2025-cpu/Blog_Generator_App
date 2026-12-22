// Trim: a stray space after `=` in an env file (or the Vercel dashboard) breaks the URL and key.
export const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const rawAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

/**
 * A secret key (`sb_secret_...`) or a database connection string pasted into the public slot would be
 * shipped to every browser. Refuse it: the app runs as if Supabase were not configured.
 */
export const supabaseKeyProblem: string | null =
  rawAnonKey.startsWith("sb_secret_") || rawAnonKey.startsWith("postgres")
    ? "NEXT_PUBLIC_SUPABASE_ANON_KEY holds a secret key. Use the publishable (sb_publishable_...) or anon key instead."
    : null;

export const supabaseAnonKey = supabaseKeyProblem ? "" : rawAnonKey;

/** False until the Supabase env vars are set; the app then runs without auth or saving. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
