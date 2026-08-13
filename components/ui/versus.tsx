import Link from "next/link";
import { Check, X } from "lucide-react";

export interface VersusRow {
  /** What the comparison is about — was the row header in the old table. */
  label: string;
  /** How it goes without us. */
  them: string;
  /** How it goes with us. */
  us: string;
}

/**
 * Two side-by-side comparison cards, in the shape of 21st.dev's comparison-2.
 *
 * Replaces the three-column .compare-table on Home and Aldyn: same content,
 * but it stacks on a phone instead of scrolling sideways inside a 640px-wide
 * table. Each row repeats its label on both sides, since once the pairing
 * isn't held by a grid a bare value like "One team" has nothing to attach to.
 */
export function Versus({
  rows,
  themTitle,
  usTitle,
  badge = "Recommended",
  cta,
  note,
}: {
  rows: VersusRow[];
  themTitle: string;
  usTitle: string;
  badge?: string;
  cta: { href: string; label: string };
  /** The old table's <caption>, kept as a footnote under the pair. */
  note?: string;
}) {
  return (
    <>
      <div className="versus">
        <article className="versus-card versus-card--them">
          <header className="versus-head">
            <h3>{themTitle}</h3>
          </header>
          <ul className="versus-list">
            {rows.map((row) => (
              <li key={row.label} className="versus-row">
                <span className="versus-mark versus-mark--no" aria-hidden="true">
                  <X />
                </span>
                <span className="versus-text">
                  <span className="versus-label">{row.label}</span>
                  <span className="versus-value">{row.them}</span>
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="versus-card versus-card--us">
          <header className="versus-head">
            <h3>{usTitle}</h3>
            <span className="versus-badge">{badge}</span>
          </header>
          <ul className="versus-list">
            {rows.map((row) => (
              <li key={row.label} className="versus-row">
                <span className="versus-mark versus-mark--yes" aria-hidden="true">
                  <Check />
                </span>
                <span className="versus-text">
                  <span className="versus-label">{row.label}</span>
                  <span className="versus-value">{row.us}</span>
                </span>
              </li>
            ))}
          </ul>
          <footer className="versus-foot">
            <Link href={cta.href} className="btn btn-primary">
              {cta.label} <span className="arrow">→</span>
            </Link>
          </footer>
        </article>
      </div>
      {note ? <p className="versus-note">{note}</p> : null}
    </>
  );
}
