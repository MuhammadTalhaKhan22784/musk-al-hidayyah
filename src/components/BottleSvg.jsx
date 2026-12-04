import { useId } from 'react';

// Drawn bottles for the shop grid, the cart, and phones without WebGL.
export default function BottleSvg({ product: p, height = 220, className }) {
  const uid = useId().replace(/:/g, '');
  const g = (n) => `${n}-${uid}`;
  const name = p.name.toUpperCase();
  const defs = (
    <defs>
      <linearGradient id={g('glass')} x1="0" x2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
        <stop offset="0.08" stopColor="#fff" stopOpacity="0.06" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.9" stopColor="#fff" stopOpacity="0.08" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.32" />
      </linearGradient>
      <linearGradient id={g('shade')} x1="0" x2="1">
        <stop offset="0" stopColor="#000" stopOpacity="0.55" />
        <stop offset="0.3" stopColor="#000" stopOpacity="0" />
        <stop offset="0.7" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.6" />
      </linearGradient>
      <linearGradient id={g('cap')} x1="0" x2="1">
        <stop offset="0" stopColor="#050403" />
        <stop offset="0.3" stopColor="#2C2723" />
        <stop offset="0.45" stopColor="#4C453F" />
        <stop offset="0.62" stopColor="#191613" />
        <stop offset="1" stopColor="#040302" />
      </linearGradient>
      <linearGradient id={g('gold')} x1="0" x2="1">
        <stop offset="0" stopColor="#3E2706" />
        <stop offset="0.22" stopColor="#B98A2E" />
        <stop offset="0.42" stopColor="#FFF2C4" />
        <stop offset="0.6" stopColor="#D9AE52" />
        <stop offset="0.85" stopColor="#6B4410" />
        <stop offset="1" stopColor="#2E1C04" />
      </linearGradient>
    </defs>
  );

  if (p.shape === 'round') {
    const body = 'M128 196L128 214C128 236 34 248 30 300L30 516Q30 544 58 544L262 544Q290 544 290 516L290 300C286 248 192 236 192 214L192 196Z';
    return (
      <svg className={className} height={height} viewBox="0 0 320 560" aria-hidden="true">
        {defs}
        <path d={body} fill={p.liquid} />
        <path d={body} fill={`url(#${g('shade')})`} />
        <path d={body} fill={`url(#${g('glass')})`} stroke="#fff" strokeOpacity="0.25" strokeWidth="2" />
        <rect x="30" y="318" width="260" height="178" fill="#0B0A09" />
        <text x="150" y="374" textAnchor="middle" fontFamily="Aref Ruqaa, serif" fontSize="40" fill="#F2EBDD">مسک ال ہدایہ</text>
        <text x="160" y="452" textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight="600" fontSize="50" fill="#C9A45C">{name}</text>
        <rect x="116" y="176" width="88" height="24" rx="2" fill={`url(#${g('gold')})`} />
        <rect x="106" y="30" width="108" height="150" rx="10" fill={`url(#${g('cap')})`} />
      </svg>
    );
  }
  if (p.shape === 'attar') {
    return (
      <svg className={className} height={height} viewBox="0 0 100 266" aria-hidden="true">
        {defs}
        <path d="M22 66C22 18 78 18 78 66Z" fill={`url(#${g('gold')})`} />
        <path d="M44 22C44 10 56 10 56 22Z" fill={`url(#${g('gold')})`} />
        <rect x="22" y="64" width="56" height="30" fill={`url(#${g('gold')})`} />
        <rect x="20" y="98" width="60" height="164" rx="6" fill={p.liquid} />
        <rect x="20" y="98" width="60" height="164" rx="6" fill={`url(#${g('shade')})`} />
        <rect x="20" y="98" width="60" height="164" rx="6" fill={`url(#${g('glass')})`} stroke="#fff" strokeOpacity="0.4" />
        <rect x="40" y="112" width="20" height="136" fill="#0C0806" />
        <text transform="translate(54 180) rotate(90)" textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight="500" fontSize={name.length > 10 ? 9 : 11} letterSpacing="1" fill="#F2EBDD">{name}</text>
      </svg>
    );
  }
  const luxe = p.shape === 'luxe';
  const vb = luxe ? '0 0 200 300' : '0 0 200 320';
  const body = luxe ? { x: 20, y: 80, w: 160, h: 214, r: 12 } : { x: 14, y: 88, w: 172, h: 228, r: 8 };
  const cap = luxe ? { x: 70, w: 60, h: 72 } : { x: 66, w: 68, h: 82 };
  const label = luxe ? { x: 48, y: 138, w: 104, h: 124 } : { x: 40, y: 150, w: 120, h: 132 };
  const kraft = p.label === 'kraft';
  return (
    <svg className={className} height={height} viewBox={vb} aria-hidden="true">
      {defs}
      <rect x={cap.x} y="0" width={cap.w} height={cap.h} rx="4" fill={`url(#${g('cap')})`} />
      <rect {...{ x: body.x, y: body.y, width: body.w, height: body.h, rx: body.r }} fill={p.liquid} />
      <rect {...{ x: body.x, y: body.y, width: body.w, height: body.h, rx: body.r }} fill={`url(#${g('shade')})`} />
      <rect {...{ x: body.x, y: body.y, width: body.w, height: body.h, rx: body.r }} fill={`url(#${g('glass')})`} stroke="#fff" strokeOpacity="0.3" />
      <rect x={label.x} y={label.y} width={label.w} height={label.h} fill={kraft ? '#5A4430' : luxe ? '#14100C' : '#0A0A0A'} stroke={luxe ? 'none' : '#F2EBDD'} />
      {luxe && <rect x={label.x + 5} y={label.y + 5} width={label.w - 10} height={label.h - 10} fill="none" stroke={kraft ? '#E3C27A' : '#C9A45C'} strokeWidth="1.2" />}
      <text x="100" y={label.y + 30} textAnchor="middle" fontFamily="Aref Ruqaa, serif" fontSize="16" fill="#F2EBDD">مسک ال ہدایہ</text>
      <text x="100" y={label.y + label.h * 0.62} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight="600" fontSize={name.length > 9 ? 15 : 19} fill={kraft ? '#F2EBDD' : '#C9A45C'}>{name}</text>
    </svg>
  );
}
