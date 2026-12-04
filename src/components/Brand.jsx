import { Link } from 'react-router-dom';

export function Quill({ width = 22, className, style }) {
  return (
    <svg className={className} style={style} width={width} height={width * 2.5} viewBox="0 0 120 300" aria-hidden="true">
      <defs>
        <linearGradient id="quillGold" x1="0" x2="1">
          <stop offset="0" stopColor="#8C6B32" />
          <stop offset="0.5" stopColor="#F3D58E" />
          <stop offset="1" stopColor="#C9A45C" />
        </linearGradient>
      </defs>
      <path d="M60 290C58 230 30 160 40 90 48 40 80 10 110 4 100 40 96 90 84 150 76 200 66 240 62 290Z" fill="url(#quillGold)" />
      <path d="M60 296C64 220 80 120 108 6" stroke="#5A3F14" strokeWidth="3" fill="none" />
      <path d="M70 200 48 186M76 160 46 140M84 120 50 96M92 80 60 54" stroke="#5A3F14" strokeWidth="1.2" opacity="0.6" />
    </svg>
  );
}

export function Logo({ size = 'm', to = '/' }) {
  return (
    <Link to={to} className={`logo logo--${size}`} aria-label="Musk Al Hidayah, home">
      <Quill width={size === 'l' ? 34 : 18} />
      <span className="logo__words">
        <span className="logo__ar" lang="ur" dir="rtl">مسک ال ہدایہ</span>
        <span className="logo__en">MUSK AL-HIDAYAH</span>
      </span>
    </Link>
  );
}
