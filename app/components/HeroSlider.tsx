'use client';
import { useEffect, useRef, useState } from 'react';

export default function HeroSlider({ images = [] }: { images?: string[] }) {
  const slides = Array.from(new Set(images.filter(Boolean)));
  const total = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = index % Math.max(total, 1);
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(m.matches);
    update(); m.addEventListener('change', update);
    return () => m.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (total < 2 || paused || hovered || focused || reduced) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % total), 5000);
    return () => window.clearInterval(timer);
  }, [total, paused, hovered, focused, reduced]);
  function move(delta: number) { if (total) setIndex(i => (i % total + delta + total) % total); }
  if (!total) return null;
  return <div className="abm-wide-slider" role="region" aria-label="Banners da associação"
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocus={() => setFocused(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
    <style>{`
      .abm-wide-slider { width:100%; min-width:0; }
      .abm-wide-slider .banner-stage { position:relative; overflow:hidden; border-radius:16px; touch-action:pan-y; }
      .abm-wide-slider .banner-picture { display:block; width:100%; height:auto; object-fit:contain; animation:abmBannerFade .3s ease; }
      .abm-wide-slider .banner-toolbar { display:flex; align-items:center; justify-content:center; gap:8px; flex-wrap:wrap; padding:5px 8px; }
      .abm-wide-slider button { font:inherit; color:var(--verde-escuro); cursor:pointer; }
      .abm-wide-slider .banner-control { min-width:34px; min-height:34px; border:1px solid #cbdad6; border-radius:9px; background:#fff; padding:3px 8px; font-size:15px; }
      .abm-wide-slider .banner-dots { display:flex; flex-wrap:wrap; justify-content:center; }
      .abm-wide-slider .banner-dot { border:0; background:none; padding:0; width:20px; height:28px; display:grid; place-items:center; }
      .abm-wide-slider .banner-dot span { width:7px; height:7px; background:#a7b8b4; border-radius:20px; }
      .abm-wide-slider .banner-dot[aria-current=true] span { width:16px; background:var(--verde); }
      .abm-wide-slider .banner-count { font-size:12px; color:var(--texto-claro); }
      .abm-wide-slider dialog { margin:auto; width:min(98vw, 1400px); max-width:98vw; max-height:95vh; border:0; background:#fff; border-radius:12px; padding:8px; }
      .abm-wide-slider dialog::backdrop { background:rgba(0,0,0,.85); }
      .abm-wide-slider dialog img { display:block; width:100%; max-height:85vh; object-fit:contain; }
      @keyframes abmBannerFade { from {opacity:.65} to {opacity:1} }
      @media(max-width:768px){ .abm-wide-slider .banner-stage { border-radius:0; } .abm-wide-slider .banner-toolbar { gap:4px; } }
      @media(prefers-reduced-motion:reduce){ .abm-wide-slider .banner-picture { animation:none; } }
    `}</style>
    <div className="banner-stage" onTouchStart={e => { const t=e.touches[0]; touch.current=t?{x:t.clientX,y:t.clientY}:null; }}
      onTouchCancel={() => { touch.current=null; }} onTouchEnd={e => { const a=touch.current; touch.current=null; const t=e.changedTouches[0]; if(a&&t&&total>1){const x=t.clientX-a.x,y=t.clientY-a.y;if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.3)move(x<0?1:-1);}}}>
      <img key={slides[current]} className="banner-picture" src={slides[current]} alt={`Banner da Associação Manancial ${current+1} de ${total}`} loading="eager" decoding="async" />
    </div>
    <div className="banner-toolbar">
      {total>1 && <><button type="button" className="banner-control" onClick={()=>move(-1)} aria-label="Banner anterior">‹</button>
      <div className="banner-dots">{slides.map((url,i)=><button key={url} type="button" className="banner-dot" aria-label={`Exibir banner ${i+1}`} aria-current={i===current} onClick={()=>setIndex(i)}><span/></button>)}</div>
      <button type="button" className="banner-control" onClick={()=>move(1)} aria-label="Próximo banner">›</button>
      {!reduced&&<button type="button" className="banner-control" onClick={()=>setPaused(v=>!v)} aria-label={paused?'Reproduzir':'Pausar'}>{paused?'▶':'Ⅱ'}</button>}
      <span className="banner-count">{current+1}/{total}</span></>}
      <button type="button" className="banner-control" onClick={()=>{setPaused(true);dialog.current?.showModal();}}>Ampliar</button>
    </div>
    <dialog ref={dialog} aria-label="Banner ampliado"><button type="button" className="banner-control" onClick={()=>dialog.current?.close()}>Fechar ×</button><img src={slides[current]} alt="Banner ampliado da associação"/></dialog>
  </div>;
}
