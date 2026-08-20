import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono, Spectral } from "next/font/google";
import "./globals.css";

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

export const metadata: Metadata = {
  metadataBase: new URL("https://nrdyn.com"),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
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

export default function RootLayout({ children }: LayoutProps<"/">) {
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
      <head>
        {/* Marks JS-capable visitors so mobile nav CSS can hide the flat link
            row in favor of the hamburger boot.js/Nav builds — without this,
            a no-JS visitor would lose navigation entirely at mobile widths. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
