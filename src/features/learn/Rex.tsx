/** Rex, the first bot and your coach: a dog with a crown a size too small. */
export function Rex({ className }: Readonly<{ className?: string }>) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="32" className="fill-brand-tertiary" />
      {/* Crown */}
      <path d="M23 16 21.5 6l6 4.5L32 4l4.5 6.5 6-4.5L41 16z" className="fill-brand-primary" />
      {/* Ears */}
      <path d="M18 19c-7-1-11 5-10 13 .6 5 4 8 7 6 3-2 4-9 5-13z" fill="#7a4a26" />
      <path d="M46 19c7-1 11 5 10 13-.6 5-4 8-7 6-3-2-4-9-5-13z" fill="#7a4a26" />
      {/* Head, and the lighter blaze and muzzle */}
      <path d="M32 14c-10 0-16 7-16 17 0 12 7 21 16 21s16-9 16-21c0-10-6-17-16-17z" fill="#c98d4f" />
      <path d="M32 14c-2.5 0-4 6-4 13-5 1-8 6-8 11 0 8 5.5 14 12 14s12-6 12-14c0-5-3-10-8-11 0-7-1.5-13-4-13z" fill="#f7f0e1" />
      {/* Eyes */}
      <circle cx="24" cy="29" r="2.8" fill="#24170e" />
      <circle cx="40" cy="29" r="2.8" fill="#24170e" />
      <circle cx="25" cy="28" r=".9" fill="#fff" />
      <circle cx="41" cy="28" r=".9" fill="#fff" />
      {/* Nose, mouth and tongue */}
      <path d="M29 43h6v3.5a3 3 0 0 1-6 0z" fill="#d9776b" />
      <path d="M27.5 35.5c0-2 2-3 4.5-3s4.5 1 4.5 3-2.5 4-4.5 4-4.5-2-4.5-4z" fill="#24170e" />
      <path d="M32 39v2.5m-6.5 0c1.5 2.2 5 2.2 6.5 0 1.5 2.2 5 2.2 6.5 0" fill="none" stroke="#24170e" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
