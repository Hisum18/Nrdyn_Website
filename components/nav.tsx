"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  { label: "Home", href: "/" },
  { label: "Custom AI", href: "/custom-ai-solutions" },
  { label: "Training", href: "/training" },
  { label: "Marketing", href: "/digital-marketing" },
  { label: "Aldyn", href: "/aldyn" },
];

export function Nav({
  ctaText = "Get Started",
  ctaLabel = "Get started — contact Nrdyn",
  ctaHref = "/contact",
}: {
  ctaText?: string;
  ctaLabel?: string;
  ctaHref?: string;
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
            href="/"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <svg
              className="brand-mark"
              viewBox="0 0 64 64"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <linearGradient
                  id="brandMark"
                  gradientUnits="userSpaceOnUse"
                  x1="20"
                  y1="6"
                  x2="44"
                  y2="58"
                >
                  <stop offset="0" style={{ stopColor: "var(--accent,#C98A5E)" }} />
                  <stop offset="1" style={{ stopColor: "var(--accent-2,#8FA8C4)" }} />
                </linearGradient>
              </defs>
              <path
                d="M32 6 58 21v22L32 58 6 43V21z"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <path d="M32 22 45 29.5v15L32 52l-13-7.5v-15z" fill="url(#brandMark)" />
            </svg>
            <span>Nrdyn</span>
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
