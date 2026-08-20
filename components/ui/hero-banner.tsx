import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Adapted from a pasted 21st.dev reference (responsive-hero-banner.tsx): same
 * capsule-nav-over-background composition, badge chip, serif headline, and
 * translucent pill buttons. Two deliberate departures from the source —
 * there's no <img> background (nothing to point it at; the site's own
 * .hero-aurora gradient + sunburst stands in, recolored via --accent), and no
 * partner-logo row (no equivalent real content on any page to put there).
 * The site's persistent <Nav> already sits over this section at rest, so this
 * component doesn't duplicate its own nav.
 */
interface HeroBannerProps {
  /** A product mark for the badge chip. Aldyn is a product inside a company,
      so its own logo belongs here rather than in the nav, which carries
      Nrdyn's. Renders alone if no badgeText is given. */
  badgeIcon?: ReactNode;
  badgeLabel?: string;
  badgeText?: ReactNode;
  title: ReactNode;
  description: ReactNode;
  primaryText: string;
  primaryHref: string;
  secondaryText: string;
  secondaryHref: string;
  scrollCueHref: string;
  scrollCueLabel: string;
  /** Artwork for the open half of the hero. Passing this switches the header
      from one centered column to two, so the copy keeps its measure instead of
      stretching to meet it. Omitted everywhere else, which leaves those heroes
      byte-for-byte as they were. */
  media?: ReactNode;
  /** e.g. "training-hero" for training.css's min-height + legibility wash. */
  extraClassName?: string;
}

export function HeroBanner({
  badgeIcon,
  badgeLabel,
  badgeText,
  title,
  description,
  primaryText,
  primaryHref,
  secondaryText,
  secondaryHref,
  scrollCueHref,
  scrollCueLabel,
  media,
  extraClassName,
}: HeroBannerProps) {
  const copy = (
    <>
      {(badgeText || badgeIcon) && (
        <div className="hero-intro hero-intro-1 mb-6 inline-flex items-center gap-3 self-start rounded-full bg-white/10 px-2.5 py-2 ring-1 ring-white/15 backdrop-blur">
          {badgeIcon}
          {badgeLabel && (
            <span className="inline-flex items-center rounded-full bg-white/90 px-2 py-0.5 text-xs font-medium text-neutral-900">
              {badgeLabel}
            </span>
          )}
          {badgeText && (
            <span className="text-sm font-medium text-white/90">{badgeText}</span>
          )}
        </div>
      )}

      <h1 className="hero-intro hero-intro-2">{title}</h1>
      <p className="lede hero-intro hero-intro-3">{description}</p>

      <div className="hero-ctas hero-intro hero-intro-4 flex flex-wrap items-center gap-3">
        <Link
          href={primaryHref}
          className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-neutral-900 shadow-lg shadow-black/20 transition-all hover:scale-[1.03] hover:bg-white/90"
        >
          {primaryText}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
        <Link
          href={secondaryHref}
          className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-medium text-white ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white/20 hover:ring-white/50"
        >
          {secondaryText}
        </Link>
      </div>
    </>
  );

  return (
    <header
      className={`page-hero page-hero--focus${media ? " page-hero--split" : ""}${extraClassName ? ` ${extraClassName}` : ""}`}
    >
      {/* Without media the copy is emitted as direct children, exactly as
          before, so the flex-column layout the other heroes rely on is
          unchanged. With media it gains a wrapper to become a grid cell. */}
      {media ? (
        <>
          <div className="hero-copy-col">{copy}</div>
          <div className="hero-media" aria-hidden="true">
            {media}
          </div>
        </>
      ) : (
        copy
      )}

      <a href={scrollCueHref} className="hero-scroll-cue" aria-label={scrollCueLabel}>
        <span />
      </a>
    </header>
  );
}
