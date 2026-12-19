import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { HeroBanner } from "@/components/ui/hero-banner";
import { accentVars, accent2For } from "@/lib/theme";
import { COURSES, courseById, courseHref, courseSchemaNode } from "@/sites/training/lib/courses";
import {
  buildMetadata,
  JsonLd,
  graph,
  organizationNode,
  webSiteNode,
  webPageNode,
  breadcrumbNode,
  faqNode,
  SITE,
} from "@/lib/seo";
import { ownPath, siteHref } from "@/lib/site";

/* Same green as the hub. The children are the hub's own material at depth, not
   a fifth division, and giving them their own accent would say otherwise. */
const ACCENT = "#9AA86A";

/* The predicate that governs the whole cluster. A course without a written
   `detail` block generates no route here, stays anchor-only on the hub, and
   never reaches the sitemap — so a URL cannot exist before its content does. */
export function generateStaticParams() {
  return COURSES.filter((c) => c.detail).map((c) => ({ slug: c.id }));
}

/* Typed by hand rather than with Next's generated PageProps: this page is
   built into two sites (at /rhcsa on the training site, and at /training/rhcsa
   on nrdyn.com while nrdyn.com borrows it), and each build only knows its own
   routes. */
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const course = courseById(slug);
  if (!course?.detail) return {};
  const d = course.detail;
  return buildMetadata({
    title: d.metaTitle,
    description: d.metaDescription,
    path: ownPath("training", `/${course.id}`),
    keywords: d.keywords,
    ogImage: "/og-training.png",
    ogImageAlt: "Nrdyn Training & Certifications",
    ogTitle: d.metaTitle,
    twitterTitle: course.title,
  });
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params;
  const course = courseById(slug);
  if (!course?.detail) notFound();

  const d = course.detail;
  const path = ownPath("training", `/${course.id}`);
  const url = `${SITE}${path}`;
  const siblings = COURSES.filter((c) => c.id !== course.id);

  const courseNode = courseSchemaNode(course, { withId: true });

  const jsonLd = graph(
    organizationNode(),
    webSiteNode(),
    webPageNode({
      path,
      name: d.metaTitle,
      description: d.metaDescription,
      aboutId: `${url}#course`,
      hasBreadcrumb: true,
    }),
    breadcrumbNode(path, [
      { name: "Training & Certifications", path: ownPath("training", "/") },
      { name: course.title, path },
    ]),
    courseNode,
    faqNode(path, d.faqs),
  );

  return (
    <div style={accentVars(ACCENT)}>
      <JsonLd data={jsonLd} />
      <PageEffects />

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="atmosphere" />

      <Nav ctaText="Enroll" ctaHref={siteHref("apex", "/contact")} />

      <main id="main">
        <HeroBackground accent={ACCENT} accent2={accent2For(ACCENT)} />

        <HeroBanner
          extraClassName="training-hero"
          title={
            <>
              {d.headingLead} <span className="accent">{d.headingAccent}</span>
            </>
          }
          description={d.lede}
          primaryText="Enroll"
          primaryHref={siteHref("apex", "/contact")}
          secondaryText="All certifications"
          secondaryHref={siteHref("training", "/")}
          scrollCueHref="#objectives"
          scrollCueLabel="Scroll to the syllabus"
        />

        {/* Same facts as the hub card, from the same array, so the two URLs
            cannot end up quoting different workloads at each other. */}
        <div className="cert-facts">
          <span>
            <b>Vendor:</b> {d.vendor}
          </span>
          {course.meta.map((m) => (
            <span key={m.label}>
              <b>{m.label}:</b> {m.value}
            </span>
          ))}
        </div>

        <section id="objectives" className="svc-section">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">Syllabus</div>
              <h2>What the course covers</h2>
            </div>
            <p className="lede">
              Organised by {d.vendor}&apos;s own objective domains, so what you study
              maps onto what you are assessed on.
            </p>
          </div>
          <div className="svc-list">
            {d.objectives.map((o) => (
              <article key={o.name} className="svc-row svc-row--brief reveal">
                <div className="svc-head">
                  <h3>{o.name}</h3>
                </div>
                <div className="svc-body">
                  <p>{o.blurb}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="svc-section">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">How it runs</div>
              <h2>Labs, prerequisites &amp; the exam</h2>
            </div>
          </div>
          <div className="svc-list">
            {[
              {
                title: "In the labs",
                lead: "Where the hours actually go. Each of these is done, not watched.",
                items: d.labs,
              },
              { title: "Who it's for", items: d.audience },
              { title: "Before you start", items: d.prerequisites },
            ].map((block) => (
              <article key={block.title} className="svc-row reveal">
                <div className="svc-head">
                  <h3>{block.title}</h3>
                  {block.lead && <p className="svc-lead">{block.lead}</p>}
                </div>
                <div className="svc-body">
                  <ul>
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}

            <article className="svc-row reveal">
              <div className="svc-head">
                <h3>{d.exam.code ? `The exam — ${d.exam.code}` : "Certification"}</h3>
                <p className="svc-lead">{d.exam.format}</p>
              </div>
              <div className="svc-body">
                {d.exam.length && (
                  <p>
                    <b>Length:</b> {d.exam.length}
                  </p>
                )}
                <p>{d.exam.note}</p>
              </div>
            </article>
          </div>
        </section>

        <section id="faq" className="faq">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">FAQ</div>
              <h2>Questions about {d.shortName}</h2>
            </div>
          </div>
          <div className="faq-list reveal">
            {d.faqs.map((item, i) => (
              <details key={item.q} className="faq-item" open={i === 0}>
                <summary>
                  {item.q}{" "}
                  <span className="faq-plus" aria-hidden="true">
                    +
                  </span>
                </summary>
                <div className="faq-answer">
                  <p>{item.a}</p>
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* Every child links its six siblings. Seven pages that only point back
            at the hub is a star; this makes it a cluster, and it gives someone
            comparing two certifications a path that does not go through the
            back button. */}
        <section className="svc-section">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">Other tracks</div>
              <h2>The rest of the academy</h2>
            </div>
            <p className="lede">
              <Link href={siteHref("training", "/")}>All certifications</Link> — or pick up one of
              the other six.
            </p>
          </div>
          <div className="svc-index-wrap">
            <ul className="svc-index svc-index--pairs reveal">
              {siblings.map((s) => (
                <li key={s.id} className="svc-index-row">
                  <span className="svc-index-badge">{s.badge}</span>
                  <div className="svc-index-body">
                    <h3>
                      <Link href={courseHref(s)}>{s.title}</Link>
                    </h3>
                    <p>{s.summary}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="cta">
          <h2 className="reveal">Enroll in {d.shortName}</h2>
          <p className="reveal">
            Tell us your starting point and your timeline. We&apos;ll tell you
            honestly whether this is the right track, and hold you a seat if it is.
          </p>
          <div className="hero-ctas reveal" style={{ justifyContent: "center" }}>
            <Link href={siteHref("apex", "/contact")} className="btn btn-primary">
              Enroll now <span className="arrow">→</span>
            </Link>
            <Link href={siteHref("training", "/")} className="btn btn-ghost">
              Compare certifications
            </Link>
          </div>
        </section>
      </main>

      <Footer showFaqLink />
    </div>
  );
}
