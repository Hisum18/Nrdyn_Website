import Link from "next/link";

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
          <svg
            className="footer-mark"
            viewBox="0 0 64 64"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <linearGradient
                id="footMark"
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
            <path d="M32 22 45 29.5v15L32 52l-13-7.5v-15z" fill="url(#footMark)" />
          </svg>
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
