import { NavMenu, type NavLink } from "@/components/nav-menu";
import { SITES, siteHref } from "@/lib/site";

/**
 * The menu every page carries. Its links are worked out here, at build time,
 * for the site being built: on nrdyn.com they are the plain paths they have
 * always been; on another site, nrdyn.com's pages (and any business that is
 * not live yet) are linked at their nrdyn.com addresses, and the site's own
 * entry is "/". The marker for the current page stays what it was: the link
 * whose href equals the page's path exactly.
 */
export function Nav({
  ctaText = "Get Started",
  ctaLabel = "Get started — contact Nrdyn",
  ctaHref = siteHref("apex", "/contact"),
}: {
  ctaText?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  const links: NavLink[] = [
    { label: "Home", href: siteHref("apex", "/") },
    ...SITES.filter((s) => s.menuLabel).map((s) => ({ label: s.menuLabel as string, href: siteHref(s.id, "/") })),
  ];
  return (
    <NavMenu
      links={links}
      homeHref={siteHref("apex", "/")}
      ctaText={ctaText}
      ctaLabel={ctaLabel}
      ctaHref={ctaHref}
    />
  );
}
