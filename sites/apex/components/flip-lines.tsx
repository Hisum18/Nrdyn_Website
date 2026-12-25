"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";

/** How long each line stays, in milliseconds. */
const STAY = 5000;

const LESS_MOTION = "(prefers-reduced-motion: reduce)";

function onMotionChange(tell: () => void) {
  const query = window.matchMedia(LESS_MOTION);
  query.addEventListener("change", tell);
  return () => query.removeEventListener("change", tell);
}

/** The home page's headline: a few lines in one place, turning over one at a time.
 *
 *  The first line is the page's h1. It is also the only one shown without
 *  JavaScript, or to someone who asked their device for less motion, so it has to
 *  be able to stand alone. Every line takes up its room from the start, so the
 *  doors below never move. The button is needed: text that changes by itself must
 *  be possible to stop (WCAG 2.2.2). */
export function FlipLines({ lines }: { lines: [string, string][] }) {
  const moves = useSyncExternalStore(
    onMotionChange,
    () => !window.matchMedia(LESS_MOTION).matches,
    () => false,
  );
  const [stopped, setStopped] = useState(false);
  const [turn, setTurn] = useState({ on: 0, off: -1 });
  const count = lines.length;

  useEffect(() => {
    if (!moves || stopped) return;
    const timer = setInterval(() => {
      if (!document.hidden) setTurn(({ on }) => ({ on: (on + 1) % count, off: on }));
    }, STAY);
    return () => clearInterval(timer);
  }, [moves, stopped, count]);

  const { on, off } = moves ? turn : { on: 0, off: -1 };
  const label = stopped ? "Let the headline change" : "Stop the headline from changing";

  return (
    <>
      <div className="flips hero-intro hero-intro-1">
        {lines.map(([first, second], i) => {
          const Line = i === 0 ? "h1" : "p";
          return (
            <Line
              key={first}
              className="flip"
              data-turn={i === on ? "on" : i === off ? "off" : "wait"}
            >
              <span className="flip-row">
                <span>{first} </span>
              </span>
              <span className="flip-row">
                <span>{second}</span>
              </span>
            </Line>
          );
        })}
      </div>
      {moves && (
        <button
          type="button"
          className="flips-stop hero-intro hero-intro-2"
          aria-label={label}
          title={label}
          onClick={() => setStopped(!stopped)}
        >
          {stopped ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        </button>
      )}
    </>
  );
}
