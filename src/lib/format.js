export const price = (value) =>
  value == null ? 'PKR —' : 'PKR ' + Number(value).toLocaleString('en-PK');

export const describe = (p) => [p.type, p.size].filter(Boolean).join(', ');

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
