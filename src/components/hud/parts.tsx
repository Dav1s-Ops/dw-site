export function StackChips({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul aria-label="Stack" className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t} className="hud-chip">
          {t}
        </li>
      ))}
    </ul>
  );
}

export const Arrow = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    aria-hidden="true"
  >
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
);

export const Chevron = ({ className = '' }: { className?: string }) => (
  <svg
    className={className}
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);
