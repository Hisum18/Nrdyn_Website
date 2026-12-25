import type { Metadata } from "next";
import PAGE_DATES from "./page-dates.json";
import { APEX, CURRENT, absOn, origin } from "./site";

/** Origin of the site being built: https://nrdyn.com, https://training.nrdyn.com, ... */
export const SITE = origin(CURRENT);
/** The company is one Organization, at nrdyn.com, on every site. */
export const ORG_SITE = origin(APEX);
export const ORG_ID = `${ORG_SITE}/#organization`;
export const LOGO_ID = `${ORG_SITE}/#logo`;
/** One WebSite node per site. */
export const SITE_ID = `${SITE}/#website`;
/** Not live yet: noindex everywhere, no canonical, no llms.txt (see lib/site.ts). */
const HIDDEN = CURRENT.status !== "live";

/**
 * The one place a path becomes a URL. buildMetadata and every node builder go
 * through this, so a canonical and the JSON-LD `url` for the same page cannot
 * disagree about the trailing slash the way they used to.
 */
/** Where the company works. Was written out identically in four places — here,
 *  and once in each of the three division pages' Service nodes. */
export const AREA_SERVED = [
  { "@type": "AdministrativeArea", name: "Washington, D.C. metropolitan area" },
  { "@type": "Country", name: "United States" },
];

export function abs(path: string): string {
  return path === "/" ? `${SITE}/` : `${SITE}${path}`;
}

/** lib/page-dates.json: git-ignored, written before every build and dev server
 *  by `scripts/build-seo.py dates`, one entry per route of each site. */
type PageDates = Record<string, { pages: Record<string, { date: string | null }> }>;

/** Real committed date for a route of this build. */
export function pageDate(path: string): string {
  const pages = (PAGE_DATES as unknown as PageDates)[CURRENT.id]?.pages ?? {};
  if (pages[path]?.date) return pages[path].date as string;
  /* A "/dir/*" entry covers a whole route group whose pages all render from one
     source file, and so genuinely share its date — /training/* is the seven
     certification pages, every one built from sites/training/lib/courses.ts.
     This exists so the generator never has to enumerate the slugs: it used to
     do that by regex-parsing the course list from Python to produce seven
     entries that all held the same value. */
  const group = `${path.replace(/\/[^/]+$/, "")}/*`;
  if (pages[group]?.date) return pages[group].date as string;
  /* No fallback to today's date, deliberately: a page whose date git cannot
     supply is a build to stop, not a date to invent. */
  throw new Error(
    `[seo] no committed date for ${path} on ${CURRENT.host}. Run the build through scripts/build.mjs, and commit the page first.`,
  );
}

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
  /** Emit no robots tag at all — for /404, where Next emits its own. Paired
   *  with noCanonical below so both suppressions read the same way. */
  noRobots?: boolean;
  /** Suppress the canonical. Only for noindex pages, which shouldn't self-canonical. */
  noCanonical?: boolean;
}

/** Builds the repeated title/description/canonical/OG/Twitter block every page carried by hand. */
export function buildMetadata(seo: PageSeo): Metadata {
  const url = abs(seo.path);
  const ogImage = seo.ogImage ?? "/og-image.png";
  const ogImageAlt = seo.ogImageAlt ?? "Nrdyn — excellent people you can count on";

  // Google truncates around 155-160 characters. Four descriptions had drifted
  // past it before anyone noticed, so fail loudly in dev rather than on a SERP.
  if (process.env.NODE_ENV !== "production" && seo.description.length > 155) {
    console.warn(
      `[seo] ${seo.path}: description is ${seo.description.length} chars (>155), will truncate`,
    );
  }

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    authors: [{ name: "Nrdyn" }],
    /* A hidden site is a second copy of pages nrdyn.com still serves, so every
       page of it stays out of every index until its status is flipped. */
    robots: seo.noRobots
      ? undefined
      : HIDDEN
        ? "noindex, nofollow"
        : (seo.robots ??
          "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"),
    alternates: {
      ...(seo.noCanonical || HIDDEN ? {} : { canonical: url }),
      // A hidden site publishes no llms.txt, so it cannot point at one.
      ...(HIDDEN ? {} : { types: { "text/markdown": "/llms.txt" } }),
    },
    openGraph: {
      type: "website",
      siteName: CURRENT.name,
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

/**
 * The canonical Organization, emitted in full on every page.
 *
 * It used to be written out by hand per page and had degraded into three
 * different shapes sharing one @id: the full node here on the homepage, a
 * middling one on contact/privacy/thanks, and a name+url stub on the four
 * commercial pages — so a crawler landing on /training met an organization
 * with no logo, no description and no contact point.
 *
 * Emitted in full rather than as a bare {"@id"} reference on purpose. Google
 * evaluates each URL's structured data on its own and will not fetch the
 * homepage to resolve a cross-page @id, so a reference-only node reads as
 * dangling. ~1.2KB gzipped per page buys consistency that cannot drift again.
 */
export function organizationNode() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: "Nrdyn",
    alternateName: ["NRDYN"],
    url: `${ORG_SITE}/`,
    logo: {
      "@type": "ImageObject",
      "@id": LOGO_ID,
      url: `${ORG_SITE}/logo.png`,
      width: 512,
      height: 512,
      caption: "Nrdyn",
    },
    image: { "@id": LOGO_ID },
    description:
      "Nrdyn recruits people for employers: permanent hires, contract staff and executive search. It also provides custom AI solutions, AI/DevOps/cloud training and certifications, digital marketing, and software products: Aldyn, Goaldyn, and Fasih.",
    foundingDate: "2024",
    email: "info@nrdyn.com",
    // A real place, not the unresolvable {"@type":"Place", name:"Worldwide"}
    // this replaced. City and region only — deliberately no street address.
    address: {
      "@type": "PostalAddress",
      addressLocality: "Annandale",
      addressRegion: "VA",
      addressCountry: "US",
    },
    // The whole company, recruiting included, names no region of its own.
    areaServed: [{ "@type": "Country", name: "United States" }],
    sameAs: ["https://github.com/aldyn-nrdyn", "https://www.instagram.com/nrdynofficial/"],
    contactPoint: {
      "@type": "ContactPoint",
      email: "info@nrdyn.com",
      contactType: "sales",
      availableLanguage: ["English"],
    },
    knowsAbout: [
      "Recruiting",
      "Contract Staffing",
      "Executive Search",
      "Custom AI Agents",
      "Agentic AI Development",
      "AI Infrastructure",
      "System Engineering",
      "Network Engineering",
      "AI Observability",
      "Cloud Consulting",
      "DevOps Training",
      "Red Hat Certification",
      "Cisco CCNA",
      "AWS Certification",
      "Digital Marketing",
      "SEO",
      "IRS Audit Software",
      "iOS App Development",
    ],
    // The same on every site: a business is listed at its own address once it
    // is live, and at its nrdyn.com one until then (absOn in lib/site.ts). Each
    // product is listed at the site made for it.
    //
    // Replaces `department` and `owns`, which were both type errors: department
    // expects an Organization but pointed at three Service nodes, and owns
    // expects a Product or OwnershipInfo but pointed at a SoftwareApplication
    // whose @id also dangled. hasOfferCatalog is type-correct, invents no
    // entities that don't exist, and still creates real edges to the
    // divisions' and products' URLs.
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Nrdyn businesses",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Recruiting",
            url: absOn("apex", "/employers"),
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Custom AI Solutions & Engineering",
            url: absOn("ai", "/"),
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Training & Certifications",
            url: absOn("training", "/"),
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Digital Marketing Agency",
            url: absOn("marketing", "/"),
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "SoftwareApplication",
            name: "Aldyn",
            url: "https://aldyn.nrdyn.com/",
            applicationCategory: "BusinessApplication",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "SoftwareApplication",
            name: "Goaldyn",
            url: "https://goaldyn.nrdyn.com/",
            applicationCategory: "ProductivityApplication",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "SoftwareApplication",
            name: "Fasih",
            url: "https://fasih.nrdyn.com/",
            applicationCategory: "EducationalApplication",
          },
        },
      ],
    },
  };
}

/**
 * Emitted on every page so WebPage.isPartOf always resolves. It used to dangle
 * on the four commercial pages, which had copied the WebPage node but not this
 * one — the copy-paste boundary was visible in the data.
 *
 * No potentialAction. The SearchAction that lived here declared a sitelinks
 * searchbox for a site search that does not exist (no route, no input), and
 * Google retired the feature in late 2024 regardless.
 */
export function webSiteNode() {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    name: CURRENT.name,
    ...(CURRENT.alternateName ? { alternateName: CURRENT.alternateName } : {}),
    url: abs("/"),
    publisher: { "@id": ORG_ID },
    inLanguage: "en-US",
  };
}

/**
 * A division's Service node. custom-ai-solutions, digital-marketing and
 * training each hand-built this, identical but for four strings — the same
 * copy-drift shape the rest of this file exists to prevent.
 */
export function serviceNode(o: {
  path: string;
  name: string;
  serviceType: string;
  description: string;
}) {
  return {
    "@type": "Service",
    "@id": `${abs(o.path)}#service`,
    name: o.name,
    serviceType: o.serviceType,
    url: abs(o.path),
    description: o.description,
    provider: { "@id": ORG_ID },
    areaServed: AREA_SERVED,
  };
}

export function webPageNode(o: {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "ContactPage" | "AboutPage";
  aboutId?: string;
  primaryImageId?: string;
  hasBreadcrumb?: boolean;
}) {
  return {
    "@type": o.type ?? "WebPage",
    "@id": `${abs(o.path)}#webpage`,
    url: abs(o.path),
    name: o.name,
    description: o.description,
    isPartOf: { "@id": SITE_ID },
    about: { "@id": o.aboutId ?? ORG_ID },
    ...(o.primaryImageId ? { primaryImageOfPage: { "@id": o.primaryImageId } } : {}),
    ...(o.hasBreadcrumb && o.path !== "/" ? { breadcrumb: { "@id": `${abs(o.path)}#breadcrumb` } } : {}),
    publisher: { "@id": ORG_ID },
    dateModified: pageDate(o.path),
    inLanguage: "en-US",
  };
}

/**
 * Home is prepended automatically; pass the trail below it. A home page has no
 * breadcrumb (null, which graph() drops), and a crumb for "/" in the trail is
 * the home crumb already: on its own site a business's page sits at "/", where
 * nrdyn.com serves the same page one level down.
 */
export function breadcrumbNode(path: string, trail: { name: string; path: string }[]) {
  if (path === "/") return null;
  return {
    "@type": "BreadcrumbList",
    "@id": `${abs(path)}#breadcrumb`,
    itemListElement: [{ name: "Home", path: "/" }, ...trail.filter((c) => c.path !== "/")].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: abs(c.path),
    })),
  };
}

/**
 * Fed the same array the page renders its <details> from. The homepage was the
 * only page that hand-wrote both copies, and it was the only page that drifted:
 * three questions in the markup against four on screen, with two answers whose
 * wording had diverged. The four pages already mapping one array were perfect.
 */
export function faqNode(path: string, faqs: { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    "@id": `${abs(path)}#faq`,
    isPartOf: { "@id": `${abs(path)}#webpage` },
    about: { "@id": ORG_ID },
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/**
 * Owns the ListItem wrapper and `position` so callers can't get them wrong.
 * All three hand-written lists were malformed, each differently: two put
 * `position` directly on the Service/Course (it belongs to ListItem, and is
 * invalid on either) and the third omitted it entirely.
 */
export function itemListNode(path: string, name: string, items: object[]) {
  return {
    "@type": "ItemList",
    "@id": `${abs(path)}#itemlist`,
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item,
    })),
  };
}

/** One @graph per page, so nodes can cross-reference by @id within the document. */
export function graph(...nodes: unknown[]) {
  return { "@context": "https://schema.org", "@graph": nodes.flat().filter(Boolean) };
}

/** JSON-LD, rendered as a raw <script> since Next has no first-class API for it. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // `<` is escaped so a "</script>" ever appearing in copy can't close the
        // tag early. Everything here is author-controlled today; this keeps the
        // primitive safe if it ever isn't.
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
