// ─────────────────────────────────────────────────────────────
// The one file the shop owner edits.
// Prices are in PKR. Leave a price as null until it is confirmed:
// the site then shows "PKR —" and leaves it out of the WhatsApp message.
// ─────────────────────────────────────────────────────────────

export const STORE = {
  name: 'Musk Al Hidayah',
  // WhatsApp number in international format, digits only (0349 6814033).
  whatsapp: '923496814033',
  whatsappDisplay: '0349 6814033',
  instagram: 'https://www.instagram.com/muskalhidayah/',
  facebook: null, // add the page link when you have it
  deliveryFee: null, // e.g. 250. null = "confirmed on WhatsApp"
  deliveryTime: null, // e.g. '2 to 4 working days'
  cities: ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Hyderabad', 'Peshawar', 'Quetta', 'Other city'],
};

// shape: 'round' (Majestic), 'square' (50 ml), 'luxe' (30 ml), 'attar'
// category: 'perfume' | 'luxe' | 'her' | 'attar'
// liquid: the colour of the juice, used by the 3D bottle and the drawings
// tags: used by the scent finder (when / kind / who)
export const PRODUCTS = [
  {
    id: 'majestic', name: 'Majestic', shape: 'round', category: 'perfume',
    type: 'Eau de Parfum', size: '50 ml', price: null, liquid: '#7A3E14',
    line: 'Oakmoss, English lavender, blackcurrant and jasmine. Be bold. Be unforgettable. Be Majestic.',
    notes: ['Oakmoss', 'English lavender', 'Blackcurrant', 'Jasmine'],
    tags: ['woody', 'occasion', 'daily', 'him'], featured: true,
  },
  {
    id: 'sensation', name: 'Sensation', shape: 'square', category: 'perfume',
    type: 'Eau de Parfum', size: '50 ml', price: null, liquid: '#2B3E66',
    line: 'Made for movement. The house calls it the scent of fitness.',
    tags: ['fresh', 'sport', 'daily', 'him'],
  },
  {
    id: 'warrior', name: 'Warrior', shape: 'square', category: 'perfume',
    type: 'Eau de Parfum', size: '50 ml', price: null, liquid: '#8FA8A4',
    line: 'Fresh, like sea air on a hot day.',
    tags: ['fresh', 'daily', 'him', 'any'],
  },
  {
    id: 'desire', name: 'Desire', shape: 'square', category: 'perfume',
    type: 'Eau de Parfum', size: null, price: null, liquid: '#B89A5E',
    line: 'An evening perfume, warm and close.',
    tags: ['sweet', 'evening', 'him', 'any'],
  },
  {
    id: 'aura', name: 'Aura', shape: 'square', category: 'perfume',
    type: 'Eau de Parfum', size: null, price: null, liquid: '#C9A77A',
    line: null, tags: ['woody', 'daily', 'him'],
  },
  {
    id: 'sarkar', name: 'Sarkar', shape: 'square', category: 'perfume',
    type: 'Eau de Parfum', size: null, price: null, liquid: '#A8742E',
    line: null, tags: ['woody', 'occasion', 'him'],
  },
  {
    id: 'haya', name: 'Haya', shape: 'square', category: 'her',
    type: 'Eau de Parfum', size: null, price: null, liquid: '#D98C8C',
    line: 'Soft and floral, for her.',
    tags: ['floral', 'sweet', 'her', 'daily'],
  },
  {
    id: 'elegance', name: 'Elegance', shape: 'luxe', category: 'luxe',
    type: 'Eau de Parfum', size: '30 ml', price: null, liquid: '#E3B65C', label: 'framed',
    line: 'Light enough for every day, from the Luxe line.',
    tags: ['floral', 'daily', 'any', 'her'],
  },
  {
    id: 'iconic', name: 'Iconic', shape: 'luxe', category: 'luxe',
    type: 'Eau de Parfum', size: '30 ml', price: null, liquid: '#C98F2E', label: 'kraft',
    line: 'Oud-dark and smoky, from the Luxe line.',
    tags: ['woody', 'evening', 'occasion', 'any'],
  },
  {
    id: 'legend', name: 'Legend', shape: 'luxe', category: 'luxe',
    type: 'Eau de Parfum', size: '30 ml', price: null, liquid: '#D9A441', label: 'framed',
    line: 'The symbol of the Luxe line.',
    tags: ['woody', 'occasion', 'him'],
  },
  {
    id: 'white-musk', name: 'White Musk', shape: 'attar', category: 'attar',
    type: 'Attar', size: null, price: null, liquid: '#E6D49C', line: null, tags: [],
  },
  {
    id: 'dirham', name: 'Dirham', shape: 'attar', category: 'attar',
    type: 'Attar', size: null, price: null, liquid: '#D9A23A', line: 'The purity of soul.', tags: [],
  },
  {
    id: 'bomb-shell', name: 'Bomb Shell', shape: 'attar', category: 'attar',
    type: 'Attar', size: null, price: null, liquid: '#DB9550', line: null, tags: [],
  },
  {
    id: 'one-men-show', name: 'One Men Show', shape: 'attar', category: 'attar',
    type: 'Attar', size: null, price: null, liquid: '#C2851F', line: null, tags: [],
  },
];

// The three perfumes in the hero slider, in order. The tagline is the big
// line beside the bottle and `sub` the small one under it; keep both in the
// house's own words.
export const HERO = [
  { id: 'majestic', tagline: 'The essence of leadership.', sub: 'Oakmoss, English lavender, blackcurrant and jasmine. Be bold. Be unforgettable. Be Majestic.' },
  { id: 'sensation', tagline: 'The scent of fitness.', sub: 'Made for movement.' },
  { id: 'legend', tagline: 'The symbol of the Luxe line.', sub: null },
];

export const OFFERS = [
  // Set active: true only for offers that are running now.
  { id: 'b1g1', active: true, title: 'Buy one, get one free', body: 'Pick any two perfumes.', price: null, until: null },
  { id: 'attars3', active: true, title: 'Any three attars', body: 'Mix the oils you like.', price: null, until: null },
];

// Screenshots of real customer messages, saved in /public/reviews/.
// e.g. { src: '/reviews/ayesha.jpg', alt: 'WhatsApp message from a customer in Lahore praising Majestic' }
export const REVIEWS = [];

// Until there are real screenshots, the page shows three sample chat cards,
// clearly marked "Sample", so the client can see the layout.
// Set to false before going live if REVIEWS is still empty.
export const SHOW_SAMPLE_REVIEWS = true;

export const FAQ = [
  ['Can I pay cash when it arrives?', 'Yes. Cash on delivery, anywhere in Pakistan.'],
  ['How long does delivery take?', null],
  ['How long does the scent last on skin?', null],
  ['Are these the original designer perfumes?', null],
  ['What if a bottle arrives broken?', null],
  ['Do the attars contain alcohol?', null],
];

export const byId = (id) => PRODUCTS.find((p) => p.id === id);
