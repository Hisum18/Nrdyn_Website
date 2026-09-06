import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export function Footer({
  showFaqLink = false,
  disclaimer,
}: {
  showFaqLink?: boolean;
  disclaimer?: string;
}) {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          {/* Same stale hexagon the homepage's "Four divisions" card carried —
              see the note there. Replaced with the current mark for the same
              reason: it inherits text colour instead of an accent gradient,
              so it holds against every page's accent instead of just some. */}
          <BrandMark className="footer-mark" />
          <p>
            Nrdyn is one company with four divisions: custom AI solutions, training
            &amp; certifications, digital marketing, and Aldyn, Goaldyn &amp; Fasih.
          </p>
        </div>
        <nav className="footer-col" aria-label="Divisions">
          <h3>Divisions</h3>
          <ul>
            <li>
              <Link href="/custom-ai-solutions">Custom AI Solutions</Link>
            </li>
            <li>
              <Link href="/training">Training &amp; Certifications</Link>
            </li>
            <li>
              <Link href="/digital-marketing">Digital Marketing</Link>
            </li>
            <li>
              <Link href="/products">Products</Link>
            </li>
          </ul>
        </nav>
        <nav className="footer-col" aria-label="Company">
          <h3>Company</h3>
          <ul>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/about">About</Link>
            </li>
            {showFaqLink && (
              <li>
                <Link href="#faq">FAQ</Link>
              </li>
            )}
            <li>
              <Link href="/contact">Contact</Link>
            </li>
            <li>
              <Link href="/privacy">Privacy</Link>
            </li>
          </ul>
        </nav>
        <div className="footer-col">
          <h3>Get in touch</h3>
          <ul>
            <li>
              <a href="mailto:info@nrdyn.com">info@nrdyn.com</a>
            </li>
            <li>
              {/* rel="me" is what makes this a verifiable identity claim rather
                  than an outbound link, and it is the same edge the
                  Organization's sameAs asserts in JSON-LD. Two independent
                  profiles is the difference between a search engine guessing at
                  which "Nrdyn" this is and knowing. */}
              <a
                href="https://www.instagram.com/nrdynofficial/"
                rel="me noopener"
                target="_blank"
              >
                Instagram
              </a>
            </li>
            {/* The Organization schema claims Annandale, VA. A location asserted
                only in markup the visitor never sees is a weak signal and reads
                as one; this is the page agreeing with its own structured data.
                City and region only — no street address, deliberately. */}
            <li className="footer-place">
              <address>Annandale, Virginia</address>
            </li>
          </ul>
        </div>
      </div>
      {disclaimer && <p className="footer-disclaimer">{disclaimer}</p>}
      <div className="footer-base">
        <span>© 2026 Nrdyn. All rights reserved.</span>
        <span>One brand · Four divisions</span>
      </div>
    </footer>
  );
}
