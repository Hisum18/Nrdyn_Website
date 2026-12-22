import { NavMenu, type NavLink } from "@/components/nav-menu";
import { CURRENT, SITES, siteHref } from "@/lib/site";

/**
 * The top of every page: a slim bar with all the businesses, and below it the
 * menu of the site being built. On a phone both are in one panel.
 *
 * Every link is worked out here, at build time, for that site. In the bar, a
 * business is a plain path where this site serves its pages, its own address
 * once it is live, and its nrdyn.com address until then. The menu holds only
 * the site's own pages and sections (`menu` in lib/sites.json), so it is the
 * same whichever page is open; on nrdyn.com that includes the pages it borrows.
 */
export function Nav({
  ctaText = "Get Started",
  ctaLabel,
  ctaHref = siteHref("apex", "/contact"),
}: {
  ctaText?: string;
  /** What a screen reader says for the button, when that is more than its text. It has to start with the text. */
  ctaLabel?: string;
  ctaHref?: string;
}) {
  const businesses: NavLink[] = SITES.filter((s) => s.barLabel).map((s) => ({
    label: s.barLabel as string,
    href: siteHref(s.id, "/"),
  }));
  const links: NavLink[] = (CURRENT.menu ?? []).map(({ label, path }) => ({ label, href: path }));
  return (
    <NavMenu
      businesses={businesses}
      links={links}
      homeLabel={`${CURRENT.name} home`}
      ctaText={ctaText}
      ctaLabel={ctaLabel}
      ctaHref={ctaHref}
    />
  );
}
