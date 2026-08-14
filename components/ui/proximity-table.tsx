"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";

/**
 * Proximity-hover highlighting for a table, from 21st.dev (micka_design/table).
 *
 * A single highlight block slides to whichever row the pointer is nearest,
 * rather than each row lighting up on its own :hover. On a table you read
 * across — certification, prep time, audience — that continuity is the point:
 * the highlight tracks you between rows instead of blinking on and off, so you
 * don't lose your line halfway across.
 *
 * Rebuilt rather than installed. The published version is a full replacement
 * set of table primitives (Table, TableHeader, TableBody, TableRow, TableHead,
 * TableCell) styled with shadcn's --background/--foreground and Tailwind
 * neutral scales. Adopting it would mean giving up the real <table> markup
 * this page needs -- grouped <tbody> sections, scope="row"/"colgroup" headers,
 * a <caption> -- to gain one effect. This keeps the markup and takes only the
 * mechanic: a wrapper that measures rows, and a <tr> that registers itself.
 *
 * It also imports framer-motion; this project has `motion`, the same library
 * under its current name, so the import points there instead.
 */

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface Ctx {
  register: (index: number, el: HTMLTableRowElement | null) => void;
  active: number | null;
}

const ProximityCtx = createContext<Ctx | null>(null);

export function ProximityTable({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef(new Map<number, HTMLTableRowElement>());
  const rectsRef = useRef<Rect[]>([]);
  const rafRef = useRef<number | null>(null);

  const [rects, setRects] = useState<Rect[]>([]);
  const [active, setActive] = useState<number | null>(null);
  // The highlight follows the pointer continuously, so it's switched off
  // rather than slowed when the OS asks for reduced motion.
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setEnabled(!query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  const register = useCallback((index: number, el: HTMLTableRowElement | null) => {
    if (el) rowsRef.current.set(index, el);
    else rowsRef.current.delete(index);
  }, []);

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const wr = wrap.getBoundingClientRect();
    const next: Rect[] = [];
    rowsRef.current.forEach((el, index) => {
      const r = el.getBoundingClientRect();
      next[index] = {
        top: r.top - wr.top + wrap.scrollTop,
        left: r.left - wr.left + wrap.scrollLeft,
        width: r.width,
        height: r.height,
      };
    });
    rectsRef.current = next;
    setRects(next);
  }, []);

  // Row geometry changes with the viewport — cells re-wrap, the table can start
  // scrolling horizontally — so measuring once on mount would leave the
  // highlight pinned to stale positions after any resize.
  useEffect(() => {
    measure();
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [measure, children]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const onMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!enabled) return;
      const y = e.clientY;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const wrap = wrapRef.current;
        if (!wrap) return;
        const wr = wrap.getBoundingClientRect();
        let nearest: number | null = null;
        let best = Infinity;
        rectsRef.current.forEach((r, i) => {
          if (!r) return;
          const centre = wr.top + r.top - wrap.scrollTop + r.height / 2;
          const d = Math.abs(y - centre);
          if (d < best) {
            best = d;
            nearest = i;
          }
        });
        setActive(nearest);
      });
    },
    [enabled],
  );

  const onMouseLeave = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setActive(null);
  }, []);

  const rect = active !== null ? rects[active] : null;

  return (
    <ProximityCtx.Provider value={{ register, active }}>
      <div
        ref={wrapRef}
        className={className}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      >
        <AnimatePresence>
          {rect && (
            <motion.div
              className="proximity-glow"
              aria-hidden="true"
              initial={{ opacity: 0, top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
              animate={{ opacity: 1, top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              transition={{
                type: "spring",
                duration: 0.22,
                bounce: 0,
                opacity: { duration: 0.12 },
              }}
            />
          )}
        </AnimatePresence>
        {children}
      </div>
    </ProximityCtx.Provider>
  );
}

/**
 * A row that takes part in the proximity highlight. Rows without an `index` —
 * the group headers — are skipped, so the highlight only ever lands on a real
 * certification and never on a "RED HAT" band.
 */
export function ProximityRow({
  index,
  children,
  className,
}: {
  index?: number;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLTableRowElement>(null);
  const ctx = useContext(ProximityCtx);

  useEffect(() => {
    if (index === undefined || !ctx) return;
    ctx.register(index, ref.current);
    return () => ctx.register(index, null);
  }, [index, ctx]);

  const isActive = index !== undefined && ctx?.active === index;

  return (
    <tr
      ref={ref}
      className={[className, isActive ? "is-active" : ""].filter(Boolean).join(" ") || undefined}
    >
      {children}
    </tr>
  );
}
