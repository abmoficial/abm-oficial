'use client';

import { useEffect, useState } from 'react';

export default function HeroSlider({ images = [] }: { images?: string[] }) {
  const slides = Array.from(new Set(images.filter(Boolean)));
  const total = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const current = total ? index % total : 0;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (total <= 1 || paused || hovered || reducedMotion) return;
    const timer = window.setInterval(() => {
      setIndex(previous => (previous + 1) % total);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [total, paused, hovered, reducedMotion]);

  if (!total) return <div className="hero-card-image-empty">💚</div>;
  if (total === 1) return <img src={slides[0]} alt="Banner da Associação Beneficente Manancial" className="hero-banner" loading="eager" decoding="async" />;

  return (
    <div className="abm-hero-slider" role="region" aria-label="Banners da associação"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <style>{`
        .abm-hero-slider { position: relative; width: 100%; min-width: 0; overflow: hidden; border-radius: 16px; background: #f0f4f1; }
        .abm-hero-slider-stage { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; }
        .abm-hero-slider-slide { position: absolute; inset: 0; opacity: 0; visibility: hidden; transition: opacity .65s ease, visibility .65s ease; }
        .abm-hero-slider-slide.active { opacity: 1; visibility: visible; }
        .abm-hero-slider-slide img { display: block; width: 100%; height: 100%; object-fit: contain; object-position: center; }
        .abm-hero-slider-arrow { position: absolute; top: 50%; transform: translateY(-50%); z-index: 5; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,.3); border-radius: 50%; background: rgba(15,46,40,.72); color: white; font-size: 24px; cursor: pointer; padding: 0; }
        .abm-hero-slider-arrow:hover { background: rgba(15,46,40,.95); }
        .abm-hero-slider-prev { left: 10px; }
        .abm-hero-slider-next { right: 10px; }
        .abm-hero-slider-controls { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 5px; padding: 5px 8px; background: rgba(15,46,40,.05); }
        .abm-hero-slider-dot { display: flex; align-items: center; justify-content: center; width: 24px; height: 28px; border: 0; background: transparent; cursor: pointer; padding: 0; }
        .abm-hero-slider-dot span { display: block; width: 8px; height: 8px; border-radius: 20px; background: rgba(15,46,40,.25); transition: all .25s ease; }
        .abm-hero-slider-dot.active span { width: 20px; background: var(--verde, #1a4d42); }
        .abm-hero-slider-pause { min-width: 32px; min-height: 32px; border: 0; border-radius: 8px; padding: 4px; background: transparent; color: var(--verde, #1a4d42); font-size: 15px; cursor: pointer; }
        @media (max-width: 768px) {
          .abm-hero-slider { border-radius: 12px; }
          .abm-hero-slider-arrow { width: 34px; height: 34px; font-size: 22px; }
          .abm-hero-slider-prev { left: 6px; }
          .abm-hero-slider-next { right: 6px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .abm-hero-slider-slide, .abm-hero-slider-dot span { transition: none; }
        }
      `}</style>
      <div className="abm-hero-slider-stage" aria-live="off">
        {slides.map((url, i) => (
          <div key={url} className={'abm-hero-slider-slide' + (i === current ? ' active' : '')} aria-hidden={i !== current}>
            <img src={url} alt={`Banner ${i + 1} da Associação Manancial`} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" draggable={false} />
          </div>
        ))}
        <button type="button" className="abm-hero-slider-arrow abm-hero-slider-prev" aria-label="Imagem anterior" onClick={() => setIndex(v => (v % total - 1 + total) % total)}>‹</button>
        <button type="button" className="abm-hero-slider-arrow abm-hero-slider-next" aria-label="Próxima imagem" onClick={() => setIndex(v => (v + 1) % total)}>›</button>
      </div>
      <div className="abm-hero-slider-controls">
        {slides.map((url, i) => (
          <button key={url} type="button" className={'abm-hero-slider-dot' + (i === current ? ' active' : '')} aria-label={`Exibir imagem ${i + 1}`} aria-current={i === current ? 'true' : undefined} onClick={() => setIndex(i)}><span /></button>
        ))}
        {!reducedMotion && <button type="button" className="abm-hero-slider-pause" aria-label={paused ? 'Reproduzir carrossel' : 'Pausar carrossel'} onClick={() => setPaused(v => !v)}>{paused ? '▶' : 'Ⅱ'}</button>}
      </div>
    </div>
  );
}
