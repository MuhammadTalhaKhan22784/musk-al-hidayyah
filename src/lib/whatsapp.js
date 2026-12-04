import { STORE, byId } from '../data/store.js';
import { describe } from './format.js';

export function orderLines(items) {
  return items.map(({ id, qty }) => {
    const p = byId(id);
    return `- ${p.name} (${describe(p)}) x${qty}`;
  });
}

export function totals(items) {
  let subtotal = 0;
  let known = true;
  for (const { id, qty } of items) {
    const p = byId(id);
    if (p.price == null) known = false;
    else subtotal += p.price * qty;
  }
  const fee = STORE.deliveryFee;
  return {
    subtotal: known ? subtotal : null,
    delivery: fee,
    total: known && fee != null ? subtotal + fee : null,
  };
}

export function orderMessage(items, c = {}) {
  const t = totals(items);
  const lines = [
    `Hello ${STORE.name}, new order:`,
    ...(items.length ? orderLines(items) : ['- (nothing yet)']),
    '',
    `Name: ${c.name || '...'}`,
    `Phone: ${c.phone || '...'}`,
    `City: ${c.city || '...'}${c.area ? ', ' + c.area : ''}`,
    `Address: ${c.address || '...'}`,
  ];
  if (c.note) lines.push(`Note: ${c.note}`);
  if (t.total != null) lines.push(`Total: PKR ${t.total.toLocaleString('en-PK')}`);
  lines.push('Payment: Cash on delivery');
  return lines.join('\n');
}

export const whatsappLink = (text) =>
  `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;

export const quickOrderLink = (p, qty = 1) =>
  whatsappLink(`Hello ${STORE.name}, I would like to order:\n- ${p.name} (${describe(p)}) x${qty}\nPayment: Cash on delivery`);

export const askLink = (p) =>
  whatsappLink(`Hello ${STORE.name}, I have a question about ${p.name}.`);
