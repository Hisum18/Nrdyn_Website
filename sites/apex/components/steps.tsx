// Tailwind scan marker for this folder (checked by scripts/check.mjs): [--nrdyn-scan-sites-apex-components:1]

/** Numbered steps joined by a line. Only for things that really happen in this order. */
export function Steps({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ol className="steps">
      {items.map((item) => (
        <li key={item.title} className="step reveal">
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </li>
      ))}
    </ol>
  );
}
