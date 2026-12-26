import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono, Spectral } from "next/font/google";
import "@/styles/globals.css";
import { SITE } from "@/lib/seo";

/* The root layout of every site. Each sites/<id>/app/layout.tsx re-exports
   this file, so fonts, verification tags, the analytics beacon and the <html>
   shell are written once and cannot drift apart between sites.

   Tailwind scan marker for components/ (checked by scripts/check.mjs):
   [--nrdyn-scan-components:1] */

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const spectral = Spectral({
  variable: "--font-spectral-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

/* Read at build time in a server component, so they are inlined into the
   static HTML. An env var of the same name overrides the value here, which is
   how a staging or preview site would point at its own property.

   These two are committed rather than kept in Netlify's environment, and that
   is deliberate: neither is a secret. Both are published in the page source of
   every request by design — a crawler and a browser have to be able to read
   them — and neither grants access to anything. A Search Console token only
   proves the holder can edit this site, which is the whole point of it. Hiding
   them would cost a dashboard round-trip on every deploy and buy nothing.

   NRDYN_GOOGLE_VERIFICATION   Search Console — property https://nrdyn.com
   NRDYN_BING_VERIFICATION     Bing Webmaster Tools — not set up yet
   NRDYN_CF_BEACON_TOKEN       Cloudflare Web Analytics — site nrdyn.com */
const googleVerification =
  process.env.NRDYN_GOOGLE_VERIFICATION ?? "rGgoW1G1DfmYF5-CCBXApGmYRWttvwbhyLxyZZRJ4FQ";
const bingVerification = process.env.NRDYN_BING_VERIFICATION;
const cfBeaconToken = process.env.NRDYN_CF_BEACON_TOKEN ?? "95cf78dd771542b3ae0613c2fce11b7d";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  /* The .ico actually contains 16, 32 and 48px frames, but this declared only
     "32x32" — which undersold it to the one consumer that reads the attribute
     rather than the file. Google wants a square that is a multiple of 48px for
     the favicon it shows beside a search result, so a 32px declaration is below
     the bar it checks against. The sizes list is now honest, and icon-96 gives
     it an unambiguous one well clear of the minimum. */
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon-96.png", type: "image/png", sizes: "96x96" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  /* This tag is the verification, not a backup. A DNS TXT record would have
     given a Domain property covering www and every subdomain at once, but the
     registrar account wasn't reachable, so the property is a URL prefix on
     https://nrdyn.com. www already 301s to the apex and every canonical points
     there, so nothing real is lost. The tag survives page metadata: Next merges root
     and page metadata per top-level key, and buildMetadata never returns a
     `verification` key, so this value reaches all eight pages. */
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0B0A0A" },
    { media: "(prefers-color-scheme: light)", color: "#F4F1EC" },
  ],
  /* The site has exactly one theme and it is dark, but it never said so —
     color-scheme computed to `normal`, which leaves the browser drawing its
     own furniture for light: white scrollbars against a near-black page, and
     light form controls on /contact.

     It also has a side effect worth knowing. Extensions that force dark mode
     read this to decide whether a page needs converting. Without it, Dark
     Reader treats an already-dark site as light, rewrites every colour, and
     injects data-darkreader-* attributes and --darkreader-* variables into
     the DOM before React hydrates — which surfaces as a hydration mismatch
     naming whichever component React happened to reach first. That warning is
     the extension's edit being detected, not a fault in the markup, and it
     only ever appears for people running such an extension. */
  colorScheme: "dark",
};

/* Typed by hand rather than with Next's generated LayoutProps<"/">: those
   route types exist per site build, and this file is compiled into all of them. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`theme-dark ${instrumentSerif.variable} ${jetbrainsMono.variable} ${spectral.variable}`}
      // styles.css sets `scroll-behavior: smooth` so in-page anchors glide.
      // On a route change the router also scrolls to the top, and that
      // inherited the same easing: leaving one page near the bottom meant
      // watching the next one scroll all the way up before you could read it.
      //
      // The router only suppresses smooth scrolling for a navigation when it
      // finds this attribute — it can't tell an author's smooth scroll from
      // its own, so it looks for an explicit opt-in rather than overriding
      // the stylesheet blind. Without it the workaround is skipped entirely.
      // Anchors within a page still animate; only navigations jump.
      data-scroll-behavior="smooth"
      // The inline script below appends 'js' to this element's classList
      // before React hydrates, so the server/client className will always
      // differ by that one token — expected, not a real mismatch.
      suppressHydrationWarning
    >
      <body>
        {/* Marks JS-capable visitors so mobile nav CSS can hide the flat link
            row in favor of the hamburger boot.js/Nav builds — without this,
            a no-JS visitor would lose navigation entirely at mobile widths.

            First in <body> rather than in <head>. It still runs before
            anything is drawn, and it leaves React nothing to look for in
            <head>. Netlify writes a line break and a comment into the <head>
            of projects made on its free plan since August 2026. With the
            script in <head>, React stopped at that line break, reported a
            mismatch (error 418) and built the whole page a second time. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
        {children}

        {/* Cloudflare Web Analytics: no cookies, no localStorage, no
            cross-site identifiers, and no personal data — so it needs no
            consent banner under ePrivacy Art. 5(3), which is most of why it
            was chosen over the alternatives.

            Last in <body> and deferred so it cannot block the hero's first
            paint. Being script-based, it undercounts by whatever share of
            visitors run an ad blocker; that is fine for reading direction and
            worth knowing before these numbers are ever shown to a client.

            Requires the two matching CSP directives in netlify.toml. */}
        {cfBeaconToken ? (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: cfBeaconToken })}
          />
        ) : null}
      </body>
    </html>
  );
}
