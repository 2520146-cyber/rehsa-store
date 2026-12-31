/* Inline SVG icon set (stroke style, currentColor) */
type P = { size?: number; className?: string };
const base = (size: number) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none",
  stroke: "currentColor", strokeWidth: 1.4, "aria-hidden": true as const,
});

export const Icons = {
  search: ({ size = 19 }: P) => (<svg {...base(size)}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>),
  user: ({ size = 19 }: P) => (<svg {...base(size)}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-3.6 4.4-5.4 8-5.4s6.5 1.8 8 5.4" /></svg>),
  heart: ({ size = 19 }: P) => (<svg {...base(size)}><path d="M12 20.5C6 15.5 3 12.3 3 8.9 3 6.2 5.1 4 7.8 4c1.7 0 3.2.8 4.2 2.2C13 4.8 14.5 4 16.2 4 18.9 4 21 6.2 21 8.9c0 3.4-3 6.6-9 11.6z" /></svg>),
  heartFill: ({ size = 19 }: P) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 20.5C6 15.5 3 12.3 3 8.9 3 6.2 5.1 4 7.8 4c1.7 0 3.2.8 4.2 2.2C13 4.8 14.5 4 16.2 4 18.9 4 21 6.2 21 8.9c0 3.4-3 6.6-9 11.6z" /></svg>),
  bag: ({ size = 19 }: P) => (<svg {...base(size)}><path d="M5 8h14l-1.2 12.2a1.6 1.6 0 0 1-1.6 1.4H7.8a1.6 1.6 0 0 1-1.6-1.4L5 8z" /><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" /></svg>),
  x: ({ size = 18 }: P) => (<svg {...base(size)} strokeWidth={1.5}><path d="M5 5l14 14M19 5L5 19" /></svg>),
  menu: ({ size = 22 }: P) => (<svg {...base(size)}><path d="M3 6h18M3 12h18M3 18h12" /></svg>),
  plus: ({ size = 14 }: P) => (<svg {...base(size)} strokeWidth={1.5}><path d="M12 4v16M4 12h16" /></svg>),
  minus: ({ size = 14 }: P) => (<svg {...base(size)} strokeWidth={1.5}><path d="M4 12h16" /></svg>),
  arrow: ({ size = 16 }: P) => (<svg {...base(size)} strokeWidth={1.5}><path d="M4 12h15M13 6l6 6-6 6" /></svg>),
  check: ({ size = 17 }: P) => (<svg {...base(size)} strokeWidth={1.8}><path d="M4 12.5l5 5L20 6.5" /></svg>),
  copy: ({ size = 15 }: P) => (<svg {...base(size)}><rect x="9" y="9" width="11" height="12" rx="1.5" /><path d="M5 15V4.8C5 4 5.6 3.5 6.4 3.5H15" /></svg>),
  trash: ({ size = 15 }: P) => (<svg {...base(size)}><path d="M4 7h16M9 7V5h6v2M6.5 7l1 13h9l1-13M10 11v5M14 11v5" /></svg>),
  whatsapp: ({ size = 20 }: P) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.7.8-.8 1-.1.2-.3.2-.5.1-1.5-.7-2.5-1.3-3.5-3-.3-.5.3-.5.7-1.5.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.9.9-1.1 2.1-.4 3.5 1.2 2.4 3 4.1 5.4 5.1 1.9.8 2.6.8 3.5.7.6-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.2-.2-.2-.4-.3z" /></svg>),
  instagram: ({ size = 17 }: P) => (<svg {...base(size)}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" /></svg>),
  phone: ({ size = 16 }: P) => (<svg {...base(size)}><path d="M4 5c0-.6.4-1 1-1h3l1.5 4-2 1.5a13 13 0 0 0 6 6L15 13.5l4 1.5v3c0 .6-.4 1-1 1h-1C9.7 19 4 13.3 4 6V5z" /></svg>),
  mail: ({ size = 16 }: P) => (<svg {...base(size)}><rect x="3" y="5" width="18" height="14" rx="1.5" /><path d="M3.5 6.5L12 13l8.5-6.5" /></svg>),
  pin: ({ size = 16 }: P) => (<svg {...base(size)}><path d="M12 21s-7-5.8-7-11a7 7 0 0 1 14 0c0 5.2-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>),
  clock: ({ size = 15 }: P) => (<svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>),
  shield: ({ size = 16 }: P) => (<svg {...base(size)}><path d="M12 2.5l7.5 3v6c0 5-3.2 8.6-7.5 10-4.3-1.4-7.5-5-7.5-10v-6l7.5-3z" /><path d="M8.8 12l2.2 2.2 4.2-4.4" /></svg>),
  truck: ({ size = 17 }: P) => (<svg {...base(size)}><path d="M2.5 6h12v11h-12zM14.5 10h4l3 3v4h-7z" /><circle cx="6.5" cy="17" r="1.8" /><circle cx="17.5" cy="17" r="1.8" /></svg>),
  sparkle: ({ size = 15 }: P) => (<svg {...base(size)}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z" /></svg>),
  upload: ({ size = 17 }: P) => (<svg {...base(size)}><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 20h16" /></svg>),
  eye: ({ size = 17 }: P) => (<svg {...base(size)}><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></svg>),
  chart: ({ size = 17 }: P) => (<svg {...base(size)}><path d="M4 20V10M10 20V4M16 20v-8M21 20H3" /></svg>),
  tag: ({ size = 15 }: P) => (<svg {...base(size)}><path d="M3 11l9-8 9 9-9 8-9-9z" /><circle cx="9" cy="10" r="1.3" fill="currentColor" stroke="none" /></svg>),
  home: ({ size = 17 }: P) => (<svg {...base(size)}><path d="M4 11l8-7.5L20 11v9h-5v-6h-6v6H4v-9z" /></svg>),
  logout: ({ size = 16 }: P) => (<svg {...base(size)}><path d="M9 4H5v16h4M14 8l4 4-4 4M18 12H8" /></svg>),
  wallet: ({ size = 17 }: P) => (<svg {...base(size)}><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M16 15h2" /></svg>),
  users: ({ size = 17 }: P) => (<svg {...base(size)}><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20c1-3.4 3.5-5 6.5-5s5.5 1.6 6.5 5M16 5.5a3.5 3.5 0 0 1 0 6M18 15c2 .6 3.4 2.2 4 5" /></svg>),
  gem: ({ size = 17 }: P) => (<svg {...base(size)}><path d="M7 3h10l4 6-9 12L3 9l4-6z" /><path d="M3 9h18M9.5 3L8 9l4 12 4-12-1.5-6" /></svg>),
  image: ({ size = 17 }: P) => (<svg {...base(size)}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M3.5 18l6-5 4 3.5 3-2.5 4 4" /></svg>),
  cog: ({ size = 17 }: P) => (<svg {...base(size)}><circle cx="12" cy="12" r="3.2" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" /></svg>),
  edit: ({ size = 15 }: P) => (<svg {...base(size)}><path d="M4 20h4l11-11-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></svg>),
  box: ({ size = 17 }: P) => (<svg {...base(size)}><path d="M3 8l9-4.5L21 8v8l-9 4.5L3 16V8z" /><path d="M3 8l9 4.5L21 8M12 12.5V20.5" /></svg>),
  filter: ({ size = 16 }: P) => (<svg {...base(size)}><path d="M3 6h18M6 12h12M10 18h4" /></svg>),
  facebook: ({ size = 17 }: P) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M13.5 21v-7h2.4l.4-2.8h-2.8V9.4c0-.8.2-1.3 1.4-1.3h1.5V5.6c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.8H8v2.8h2.3v7h3.2z" /></svg>),
  tiktok: ({ size = 16 }: P) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M16.6 5.8c1 1 1.7 1.6 3 1.8v2.8c-1.5 0-2.7-.5-3.9-1.3v5.9a5.3 5.3 0 1 1-5.3-5.3c.3 0 .6 0 .9.1v2.9a2.5 2.5 0 1 0 1.7 2.3V2h2.8c0 1.5.4 2.9 1.5 3.8z" /></svg>),
  pinterest: ({ size = 17 }: P) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2a10 10 0 0 0-3.7 19.3c-.1-.8-.2-2.1 0-3l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.9 0 1.3.6 1.3 1.4 0 .9-.6 2.2-.9 3.4-.2 1 .5 1.9 1.5 1.9 1.9 0 3.3-2 3.3-4.8 0-2.5-1.8-4.3-4.4-4.3a4.6 4.6 0 0 0-4.8 4.6c0 .9.4 1.9.8 2.4.1.1.1.2.1.3l-.3 1.2c0 .2-.2.3-.4.2-1.3-.6-2.1-2.5-2.1-4C5.1 7.7 7.4 4.8 12.2 4.8c3.9 0 6.9 2.8 6.9 6.4 0 3.9-2.4 6.9-5.9 6.9-1.2 0-2.3-.6-2.6-1.3l-.7 2.7c-.3 1-1 2.2-1.5 3A10 10 0 1 0 12 2z" /></svg>),
};

export function Stars({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={className} aria-label={`${n} of 5 stars`}>
      {"★".repeat(Math.max(0, Math.min(5, n)))}
      <span className="opacity-30">{"★".repeat(5 - Math.max(0, Math.min(5, n)))}</span>
    </span>
  );
}
