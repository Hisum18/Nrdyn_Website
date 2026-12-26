import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { PageEffects } from "@/components/page-effects";
import { accentVars } from "@/lib/theme";
import {
  buildMetadata,
  breadcrumbNode,
  graph,
  JsonLd,
  organizationNode,
  webPageNode,
  webSiteNode,
} from "@/lib/seo";

const ACCENT = "#C98A5E";

const SEO = {
  title: "Privacy Policy — Nrdyn",
  description:
    "How Nrdyn collects, uses, and retains information from nrdyn.com, including its forms, résumés, hosting logs, and web fonts.",
  path: "/privacy",
};

export const metadata = buildMetadata({
  ...SEO,
  ogDescription: "How nrdyn.com handles your data.",
  twitterTitle: "Privacy Policy",
  twitterDescription: "How nrdyn.com handles your data.",
  robots: "index, follow",
});

const jsonLd = graph(
  organizationNode(),
  webSiteNode(),
  webPageNode({
    path: SEO.path,
    name: "Privacy Policy",
    description: SEO.description,
    hasBreadcrumb: true,
  }),
  breadcrumbNode(SEO.path, [{ name: "Privacy", path: "/privacy" }]),
);

export default function PrivacyPage() {
  return (
    <div style={accentVars(ACCENT)}>
      <JsonLd data={jsonLd} />
      <PageEffects />

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="atmosphere" />

      <Nav />

      <main id="main">
        <header className="page-hero">
          <div className="eyebrow">Legal</div>
          <h1>
            Privacy <span className="accent">policy.</span>
          </h1>
          <p className="lede">
            Effective date: December 25, 2026. This policy describes how Nrdyn handles
            information collected through nrdyn.com. It also covers ai.nrdyn.com,
            training.nrdyn.com, marketing.nrdyn.com and products.nrdyn.com.
          </p>
        </header>

        <div className="legal-body">
          <h2>What we collect</h2>
          <p>
            nrdyn.com is an informational website. We do not require an account, and
            we do not use advertising trackers or analytics cookies on this site.
          </p>
          <ul>
            <li>
              <strong>Our forms.</strong> If you submit our contact form, we
              receive the details you provide (name, email, company, and message). The
              form for employers also asks for the role and where the work is. We use
              these details solely to respond to your inquiry.
            </li>
            <li>
              <strong>Résumés.</strong> If you email us your résumé, the people who
              recruit at Nrdyn use it to look for a job for you. An employer sees it
              only after you say yes to that job. We keep it for as long as you want
              us to look for you. Email us and we delete it.
            </li>
            <li>
              <strong>Email.</strong> If you email info@nrdyn.com, we receive your
              email address and the contents of your message.
            </li>
            <li>
              <strong>Hosting logs.</strong> The site is hosted on Netlify, which may
              process standard technical data (such as IP addresses) in server logs
              to deliver and secure the site. See{" "}
              <a href="https://www.netlify.com/privacy/" rel="noopener">
                Netlify&apos;s privacy policy
              </a>
              .
            </li>
            <li>
              <strong>Analytics.</strong> We use Cloudflare Web Analytics to count
              page views and see which pages people reach. It sets no cookies, writes
              nothing to your browser&apos;s storage, and builds no profile or
              cross-site identifier — there is nothing for it to follow you with, and
              nothing for us to link back to you. See{" "}
              <a href="https://www.cloudflare.com/web-analytics/" rel="noopener">
                Cloudflare Web Analytics
              </a>
              .
            </li>
            <li>
              <strong>Fonts.</strong> Web fonts are served from nrdyn.com itself. They
              are downloaded when the site is built and bundled with it, so your
              browser never requests them from Google or any other font host, and no
              request carrying your IP address reaches a third party for them.
            </li>
          </ul>

          <h2>How we use information</h2>
          <p>
            We use the information you send us only to respond to your inquiry and
            carry out the engagement you request. We do not sell personal
            information.
          </p>

          <h2>Retention and your choices</h2>
          <p>
            We keep correspondence for as long as needed to handle your request and
            our business records. To ask what we hold about you, or to request
            correction or deletion, email{" "}
            <a href="mailto:info@nrdyn.com">info@nrdyn.com</a>.
          </p>

          <h2>Aldyn product data</h2>
          <p>
            The Aldyn software product handles customer case data under the
            agreement provided to Aldyn customers, separate from this website
            policy. For questions about Aldyn data handling, contact{" "}
            <a href="mailto:info@nrdyn.com">info@nrdyn.com</a>.
          </p>

          <h2>Changes</h2>
          <p>If this policy changes, we will update this page and its effective date.</p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
