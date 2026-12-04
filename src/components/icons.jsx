const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const Chat = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z" /></svg>
);
export const Bag = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
);
export const Plus = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} strokeWidth={2}><path d="M12 5v14M5 12h14" /></svg>
);
export const Close = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const Back = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M15 5l-7 7 7 7" /></svg>
);
export const Next = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M9 5l7 7-7 7" /></svg>
);
export const Cash = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base}><rect x="3" y="6" width="18" height="12" rx="1" /><circle cx="12" cy="12" r="2.5" /></svg>
);
export const Truck = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /></svg>
);
export const Rotate = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M4 12a8 8 0 0 1 14-5M20 12a8 8 0 0 1-14 5M18 3v4h-4M6 21v-4h4" /></svg>
);
export const Copy = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base}><rect x="8" y="8" width="12" height="12" rx="1" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></svg>
);
export const Menu = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M4 8h16M4 16h16" /></svg>
);
export const Share = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M4 12v7h16v-7M12 3v12M7 8l5-5 5 5" /></svg>
);

export const NoteIcon = ({ note, size = 48 }) => {
  const s = { ...base, strokeWidth: 1.5 };
  if (note === 'Oakmoss') return <svg width={size} height={size} viewBox="0 0 60 60" {...s}><path d="M30 56V30M30 30L18 16M30 30l12-16M18 16l-6-10M18 16l6-10M42 14L36 4M42 14l8-8M30 40l-10-6M30 40l12-6" /></svg>;
  if (note === 'English lavender') return <svg width={size} height={size} viewBox="0 0 60 90" {...s}><path d="M30 88C30 60 28 40 32 6" /><ellipse cx="32" cy="10" rx="3" ry="5" /><ellipse cx="27" cy="18" rx="3" ry="5" /><ellipse cx="36" cy="20" rx="3" ry="5" /><ellipse cx="27" cy="29" rx="3" ry="5" /><ellipse cx="36" cy="31" rx="3" ry="5" /></svg>;
  if (note === 'Blackcurrant') return <svg width={size} height={size} viewBox="0 0 60 60" {...s}><circle cx="20" cy="38" r="10" /><circle cx="40" cy="40" r="9" /><circle cx="31" cy="22" r="8" /><path d="M31 14c2-6 7-9 13-10" /></svg>;
  return <svg width={size} height={size} viewBox="0 0 60 60" {...s}><circle cx="30" cy="30" r="4" /><path d="M30 26c-6-10-2-20 0-20s6 10 0 20zM34 29c10-5 18 1 18 3s-10 6-18 0zM32 34c6 10 0 18-2 18s-6-10-2-18zM26 32c-10 6-18 0-18-2s10-6 18-2z" /></svg>;
};
