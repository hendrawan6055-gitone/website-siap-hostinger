export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" className="fill-primary" />
      <path d="M22 6 11 23h8l-2 11 12-18h-8l1-10Z" className="fill-highlight" />
    </svg>
  );
}
