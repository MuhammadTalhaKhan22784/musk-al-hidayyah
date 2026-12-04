import { useRef, useState } from 'react';
import { FAQ, STORE } from '../data/store.js';
import { whatsappLink } from '../lib/whatsapp.js';
import { useChapter } from './useChapter.js';

// Questions without an answer yet show only while developing.
export default function Faq() {
  const ref = useRef(null);
  const [open, setOpen] = useState(0);
  const items = FAQ.filter(([, a]) => a || import.meta.env.DEV);
  useChapter('none', ref);

  return (
    <section className="faq" id="faq" ref={ref} aria-labelledby="faq-title">
      <div>
        <h2 id="faq-title" className="display-l" data-reveal>Questions</h2>
        <p className="muted">Anything not here, <a href={whatsappLink(`Hello ${STORE.name}, I have a question.`)} target="_blank" rel="noreferrer">ask us on WhatsApp</a>.</p>
      </div>
      <ul className="faq__list">
        {items.map(([q, a], i) => (
          <li key={q}>
            <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              {q}
              <span aria-hidden="true">{open === i ? '−' : '+'}</span>
            </button>
            {open === i && <p>{a || '[Answer from the shop goes here]'}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
