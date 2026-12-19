import { useEffect, useRef, useState } from 'react';

// The hero accent word rotates through the native grain names that actually
// make up the mixes — in Kannada, the language of the collective's minds and hands.
const WORDS = [
  { kn: 'ರಾಗಿ', en: 'ragi — finger millet' },
  { kn: 'ಜೋಳ', en: 'jowar — sorghum' },
  { kn: 'ನವಣೆ', en: 'navane — foxtail millet' },
  { kn: 'ಸಾಮೆ', en: 'saame — little millet' },
  { kn: 'ಬರಗು', en: 'baragu — proso millet' },
];

export default function GrainFlip() {
  // null → render the static/SSR word; number → island has hydrated, rotate.
  const [i, setI] = useState<number | null>(null);
  const [minW, setMinW] = useState(0);
  const boxRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (rm.matches) {
      setI(0);
      return;
    } // hold on the first word
    setI(0);
    const id = setInterval(() => setI((v) => ((v ?? 0) + 1) % WORDS.length), 2600);
    return () => clearInterval(id);
  }, []);

  // Measure widest word so the headline never reflows as it rotates.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cs = getComputedStyle(el);
    ctx.font = `italic 800 ${cs.fontSize} ${cs.fontFamily}`;
    let w = 0;
    for (const wd of WORDS) w = Math.max(w, ctx.measureText(wd.kn).width);
    setMinW(Math.ceil(w) + 12);
  }, []);

  const shown = i === null ? WORDS[0] : WORDS[i];

  return (
    <span
      ref={boxRef}
      className="grain-flip"
      style={{ minWidth: minW ? `${minW}px` : undefined }}
      aria-live="off"
      data-sub={shown.en}
    >
      <span key={i === null ? -1 : i} className="grain-word">
        {shown.kn}
      </span>
    </span>
  );
}
