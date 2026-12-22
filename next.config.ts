import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// NEXT_PUBLIC_* values are inlined into the browser bundle. Stop a production build that would ship a secret.
function assertNoPublicSecrets() {
  const leaks = Object.entries(process.env)
    .filter(([name]) => name.startsWith("NEXT_PUBLIC_"))
    .filter(([, value]) => /^\s*(sb_secret_|sk-ant-|sk_live_|postgres(ql)?:\/\/)/.test(value ?? ""))
    .map(([name]) => name);
  if (leaks.length) {
    throw new Error(
      `Refusing to build: ${leaks.join(", ")} contains a secret key, and NEXT_PUBLIC_ values are sent to every browser. ` +
        "Use the Supabase publishable/anon key there, and keep secrets in server-only variables.",
    );
  }
}

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) assertNoPublicSecrets();
  return nextConfig;
}
