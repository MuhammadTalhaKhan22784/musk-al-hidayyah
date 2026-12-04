# Musk Al Hidayah: 3D landing page and WhatsApp store

Vite + React + Three.js + GSAP (ScrollTrigger) + Lenis. No backend: the cart lives in the browser and the order is sent as a WhatsApp message. Payment is cash on delivery.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production files in dist/
npm run preview  # check the production build
```

Deploy `dist/` anywhere static. On Vercel, `vercel.json` already sends every route to `index.html`.

## The one file to edit: `src/data/store.js`

- `STORE`: WhatsApp number, Instagram/Facebook links, delivery fee and delivery time.
- `PRODUCTS`: name, size, **price** (PKR, `null` until confirmed), juice colour (`liquid`), notes, and the tags the scent finder uses.
- `HERO`: the three perfumes in the hero slider, with their tagline. The notes section below follows whichever is showing.
- `OFFERS`: set `active: true` only for offers running now; add `price` and `until`.
- `REVIEWS`: put screenshots in `public/reviews/` and list them here. Until then, three chat cards marked "Sample" show the layout; set `SHOW_SAMPLE_REVIEWS` to `false` before launch if there are still no screenshots.
- `FAQ`: questions with a `null` answer show only during development.

## Still needed from the client

Prices, delivery fee and time, current offers, 3 or more review screenshots, a photo for the story section (`src/home/Story.jsx`), the logo file, the notes of every perfume except Majestic (until then the notes section describes them from their finder tags), which perfumes are for women, the right finder tags for each perfume, and FAQ answers. Also: the bottle label says "Eau de Perfume"; the site writes "Eau de Parfum".

## How the 3D works

`src/three/` has no React in it, so it can move to another platform later:

- `bottles.js`: every bottle is built from code (no model files). Labels are drawn on a canvas.
- `drop.js`: the oil drops that fall from the attar rods and splash.
- `stage.js`: the fixed 3D layer behind the landing page. Sections call `stage.chapter(name, progress)` from ScrollTrigger and the stage eases the bottles into place.
- `viewer.js`: the drag-to-turn bottle on product pages.
- `quality.js`: phones and weak laptops get a lighter scene; devices without WebGL get drawn bottles instead; "reduce motion" turns off the scroll animation and the intro.

## Product images

`public/bottles/*.webp` are rendered from the same 3D models, so the shop, cart and drawings match the 3D page. After changing a bottle (colour in `store.js`, or code in `src/three/`), render them again:

```bash
npm run dev                 # in one terminal
npx playwright install chromium   # once
npm i -D playwright               # once
npm run render:bottles      # in another terminal
```

## Pages

`/` landing, `/shop`, `/product/:id`, `/checkout`, `/order-sent`.
