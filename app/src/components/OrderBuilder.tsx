import { useEffect, useMemo, useState } from 'react';
import { products, rupee, WHATSAPP_NUMBER } from '../data/products';

const whatsappReady = /^[1-9]\d{7,14}$/.test(WHATSAPP_NUMBER);

export default function OrderBuilder() {
  const [blendKey, setBlendKey] = useState(products[0].key);
  const [qty, setQty] = useState(1);
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    // Delegate clicks so selection always updates React state, including after hydration.
    const chooseBlend = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[data-blend]');
      const key = link?.dataset.blend;
      if (key && products.some((product) => product.key === key)) setBlendKey(key);
    };
    document.addEventListener('click', chooseBlend);
    return () => document.removeEventListener('click', chooseBlend);
  }, []);

  const blend = useMemo(() => products.find((p) => p.key === blendKey)!, [blendKey]);
  const total = blend.price * qty;
  const freeDelivery = total >= 499;

  const message = useMemo(() => {
    const lines = [
      `Namaste, I'd like to order Pushti.`,
      `· Blend: ${blend.name}`,
      `· Quantity: ${qty} × ${blend.weight} (${rupee(blend.price)} each)`,
      `· Subtotal: ${rupee(total)}${freeDelivery ? ' — free Mysuru delivery' : ' (delivery to be confirmed)'}`,
    ];
    if (name.trim()) lines.push(`· Name: ${name.trim()}`);
    if (area.trim()) lines.push(`· Delivery area: ${area.trim()}`);
    return lines.join('\n');
  }, [blend, qty, total, freeDelivery, name, area]);

  const send = () => {
    if (!whatsappReady) return;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener');
  };

  return (
    <div className="ob">
      <div className="ob-form">
        <label className="ob-label" htmlFor="ob-blend">
          Blend
        </label>
        <div className="ob-select-wrap">
          <select
            id="ob-blend"
            value={blendKey}
            disabled={!hydrated}
            onChange={(e) => setBlendKey(e.target.value)}
          >
            {products.map((p) => (
              <option key={p.key} value={p.key}>
                {p.name} — {rupee(p.price)} / {p.weight}
              </option>
            ))}
          </select>
          <span className="ob-caret" aria-hidden="true">
            ▾
          </span>
        </div>

        <div className="ob-row">
          <div>
            <span className="ob-label" id="ob-qty-label">
              Quantity
            </span>
            <div className="ob-qty" role="group" aria-labelledby="ob-qty-label">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                disabled={!hydrated || qty === 1}
              >
                −
              </button>
              <output aria-live="polite">{qty}</output>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
                disabled={!hydrated || qty === 20}
              >
                +
              </button>
            </div>
          </div>
          <div className="ob-total" aria-live="polite" aria-atomic="true">
            <span className="ob-label">Subtotal</span>
            <strong>{rupee(total)}</strong>
            <span className={`ob-del ${freeDelivery ? 'ok' : ''}`}>
              {freeDelivery
                ? 'Free Mysuru delivery'
                : `Add ${rupee(499 - total)} more for free delivery`}
            </span>
          </div>
        </div>

        <div className="ob-row">
          <div>
            <label className="ob-label" htmlFor="ob-name">
              Name <span className="ob-opt">optional</span>
            </label>
            <input
              id="ob-name"
              autoComplete="name"
              maxLength={100}
              disabled={!hydrated}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="ob-label" htmlFor="ob-area">
              Area <span className="ob-opt">optional</span>
            </label>
            <input
              id="ob-area"
              autoComplete="address-level3"
              maxLength={150}
              disabled={!hydrated}
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Locality in Mysuru"
            />
          </div>
        </div>

        <button
          className="ob-send"
          type="button"
          onClick={send}
          disabled={!hydrated || !whatsappReady}
          aria-describedby="ob-hint"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
          {whatsappReady ? 'Order on WhatsApp' : 'WhatsApp coming soon'}
        </button>
        <p className="ob-hint" id="ob-hint">
          {whatsappReady ? (
            'Opens WhatsApp with your message ready to review and send.'
          ) : (
            <>
              <a href="mailto:wecare@pushtiproducts.in">Email us</a> with your order or a question
              while WhatsApp ordering is unavailable.
            </>
          )}
        </p>
      </div>

      <aside className="ob-preview" aria-label="Message preview">
        <div className="ob-pv-head">
          <span className="ob-pv-title">Your order note</span>
        </div>
        <pre className="ob-pv-body">{message}</pre>
        <div className="ob-pv-foot">
          Nothing is sent from this page. Delivery details are confirmed directly with Pushti.
        </div>
      </aside>
    </div>
  );
}
