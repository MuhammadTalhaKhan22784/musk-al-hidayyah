import { useState } from 'react';
import BottleSvg from './BottleSvg.jsx';

// Product shots rendered from the same 3D models as the landing page
// (tools/render-bottles.mjs). Every image is drawn at one scale, so an attar
// really is shorter than a 50 ml bottle. Falls back to the drawing if missing.
export default function BottleImg({ product, height = 240, className = '', eager = false }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <BottleSvg product={product} height={height * 0.86} className={className} />;
  return (
    <img
      src={`/bottles/${product.id}.webp`}
      alt=""
      width={Math.round(height * (2 / 3))}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable="false"
      className={`bottle-img ${className}`.trim()}
      style={{ height, width: 'auto' }}
      onError={() => setFailed(true)}
    />
  );
}
