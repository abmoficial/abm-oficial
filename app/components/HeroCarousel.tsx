'use client';

import { useEffect, useRef, useState } from 'react';

export default function HeroCarousel({ images }: { images: string[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [manualPause, setManualPause] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = images.length;
  const active = index % Math.max(count, 1);

  useEffect(() => {
    if (
      count < 2 ||
      paused ||
      manualPause ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [count, paused, manualPause]);

  function prev() {
    setIndex((i) => (i - 1 + count) % count);
  }

  function next() {
    setIndex((i) => (i + 1) % count);
  }

  function onTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  }

  function onTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    if (touchStartX.current == null || count < 2) return;
    const endX = e.changedTouches[0]?.clientX ?? 0;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta > 0) prev();
      else next();
    }
    touchStartX.current = null;
  }

  if (!count) {
    return <div className="hero-card-image" aria-hidden="true">💚</div>;
  }

  return (
    <div
      className="hero-media"
      role="region"
      aria-label="Imagens principais da associação"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <img
        src={images[active]}
        alt={`Banner da associação ${active + 1} de ${count}`}
      />

      {count > 1 && (
        <>
          <button type="button" className="hero-nav hero-prev" aria-label="Imagem anterior" onClick={prev}>‹</button>
          <button type="button" className="hero-nav hero-next" aria-label="Próxima imagem" onClick={next}>›</button>

          <div className="hero-toolbar">
            <div className="hero-count">{active + 1}/{count}</div>
            <div className="hero-dots" style={{ flexWrap: 'wrap' }}>
              {images.map((url, i) => (
                <button
                  key={`${url}-${i}`}
                  type="button"
                  aria-label={`Exibir imagem ${i + 1}`}
                  aria-current={i === active}
                  onClick={() => setIndex(i)}
                />
              ))}
              <button
                type="button"
                aria-label={manualPause ? 'Retomar rotação' : 'Pausar rotação'}
                onClick={() => setManualPause((v) => !v)}
                className="hero-toggle"
              >
                {manualPause ? '▶' : 'Ⅱ'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
