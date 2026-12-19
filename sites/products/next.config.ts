import type { NextConfig } from "next";

/* The Next project for products.nrdyn.com (site "products" in lib/sites.json). Build it with
   `npm run build -- products` and run it with `npm run dev -- products`, never with a
   bare `next build`: scripts/build.mjs also writes the page dates, assembles
   public/ and runs the checks.

   NEXT_PUBLIC_SITE_ID is the only thing that tells the shared code which site
   it is being compiled into. Declared under `env`, so Next inlines it into the
   server and client bundles alike. */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  agentRules: false,
  env: { NEXT_PUBLIC_SITE_ID: "products" },
};

export default nextConfig;
