import type { Metadata } from "next";

export interface PageSeo {
  title: string;
  description: string;
  path: string; // e.g. "/" or "/contact"
  keywords?: string;
  ogImage?: string; // defaults to /og-image.png
  ogImageAlt?: string;
  ogTitle?: string;
  ogDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  robots?: string;
}

/** Builds the repeated title/description/canonical/OG/Twitter block every page carried by hand. */
export function buildMetadata(seo: PageSeo): Metadata {
  const url = `https://nrdyn.com${seo.path}`;
  const ogImage = seo.ogImage ?? "/og-image.png";
  const ogImageAlt = seo.ogImageAlt ?? "Nrdyn — one company, four divisions";

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    authors: [{ name: "Nrdyn" }],
    robots:
      seo.robots ?? "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
    alternates: {
      canonical: url,
      types: {
        "text/markdown": "/llms.txt",
      },
    },
    openGraph: {
      type: "website",
      siteName: "Nrdyn",
      title: seo.ogTitle ?? seo.title,
      description: seo.ogDescription ?? seo.description,
      url,
      images: [{ url: ogImage, width: 1200, height: 630, alt: ogImageAlt }],
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: seo.twitterTitle ?? seo.title,
      description: seo.twitterDescription ?? seo.description,
      images: [ogImage],
    },
  };
}

/** JSON-LD, rendered as a raw <script> since Next has no first-class API for it. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
