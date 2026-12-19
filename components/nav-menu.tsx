"use client";

import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export interface NavLink {
  label: string;
  href: string;
}

/* The interactive half of the nav. Every href arrives ready-made from
   components/nav.tsx, a server component: importing lib/site.ts here would
   ship the whole site list (lib/sites.json) to the browser in this bundle. */
export function NavMenu({
  links: LINKS,
  homeHref,
  ctaText,
  ctaLabel,
  ctaHref,
}: {
  links: NavLink[];
  homeHref: string;
  ctaText: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let ticking = false;
    function update() {
      setScrolled(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? window.scrollY / max : 0);
      ticking = false;
    }
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onResize() {
      if (window.innerWidth > 800) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header>
      <nav
        className={`nav${scrolled ? " is-scrolled" : ""}`}
        aria-label="Main navigation"
        style={
          { "--scroll-progress": scrollProgress.toFixed(4) } as React.CSSProperties
        }
      >
        <div className="nav-inner">
          <Link
            aria-label="Nrdyn home"
            className="nav-brand"
            href={homeHref}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <BrandMark className="brand-mark" />
            {/* The mark is the N. The letter is kept here but hidden, so the
                DOM text, copy-paste and any text extraction still read
                "Nrdyn" rather than "rdyn". */}
            <span>
              <span className="sr-only">N</span>rdyn
            </span>
          </Link>
          <ul className="nav-links">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={ctaHref} className="nav-cta" aria-label={ctaLabel}>
            {ctaText}
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="nav-panel"
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>
      <div
        id="nav-panel"
        className={`nav-panel${open ? " is-open" : ""}`}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}
      >
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={pathname === link.href ? "page" : undefined}
          >
            {link.label}
          </Link>
        ))}
        <Link href={ctaHref} className="nav-cta" aria-label={ctaLabel}>
          {ctaText}
        </Link>
      </div>
    </header>
  );
}
