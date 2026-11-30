'use client';
import { useEffect, useState } from 'react';
import { safeVideoUrl, youtubeMedia } from '../../lib/gallery-media';

type Item = { id: number; title: string; caption: string; image_url: string; video_url: string; youtube_id: string; link_url: string };

export default function Carousel({ items }: { items: Item[] }) {
  const [index,setIndex]=useState(0);
  const [failed,setFailed]=useState('');
  const [paused,setPaused]=useState(false);
  const n=items.length;
  const active=index%Math.max(n,1);
  const cur=items[active];
  const yt=youtubeMedia(cur?.video_url);
  const youtubeId=yt?.id || (/^[A-Za-z0-9_-]{11}$/.test(cur?.youtube_id||'') ? cur.youtube_id : '');
  const direct=youtubeId?'':safeVideoUrl(cur?.video_url);
  const isVideo=Boolean(youtubeId||direct);
  const short=Boolean(yt?.vertical);
  const key=String(cur?.id??'');
  const external=youtubeId?`https://www.youtube.com/${short?'shorts/':'watch?v='}${youtubeId}`:direct;
  useEffect(()=>{
    if(n<2||isVideo||paused||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const timer=window.setInterval(()=>setIndex(i=>(i+1)%n),5500);
    return()=>window.clearInterval(timer);
  },[n,isVideo,paused]);
  if(!cur)return null;
  return <div className="abm-gallery-player" role="region" aria-label="Galeria de fotos e vídeos" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}>
    <style>{`
      .abm-gallery-player { width:100%; max-width:900px; margin:auto; }
      .abm-gallery-player .gallery-media { width:100%; margin:auto; overflow:hidden; border-radius:16px; background:#0e2623; }
      .abm-gallery-player .gallery-media.horizontal { aspect-ratio:16/9; }
      .abm-gallery-player .gallery-media.vertical { max-width:360px; aspect-ratio:9/16; }
      .abm-gallery-player .gallery-media iframe { display:block; border:0; width:100%; height:100%; }
      .abm-gallery-player .gallery-media video, .abm-gallery-player .gallery-media img { display:block; width:100%; height:auto; max-height:70vh; object-fit:contain; }
      .abm-gallery-player .gallery-media video { background:#000; }
      .abm-gallery-player .gallery-copy { padding:10px 4px 4px; text-align:center; overflow-wrap:anywhere; }
      .abm-gallery-player .gallery-copy h3 { font-size:1.05rem; color:var(--verde-escuro); }
      .abm-gallery-player .gallery-copy p { color:var(--texto-claro); font-size:.9rem; margin:4px 0; }
      .abm-gallery-player .gallery-copy a { color:var(--verde); font-size:.85rem; text-decoration:underline; display:inline-block; padding:6px; }
      .abm-gallery-player .gallery-controls { display:flex; justify-content:center; align-items:center; gap:8px; padding:6px; }
      .abm-gallery-player .gallery-controls button { background:white; border:1px solid #cbdad6; border-radius:9px; color:var(--verde-escuro); font-size:20px; min-width:38px; min-height:36px; cursor:pointer; }
      .abm-gallery-player .gallery-fallback { text-align:center; padding:18px; color:white; }
      .abm-gallery-player .gallery-fallback a { color:white; text-decoration:underline; }
      @media(max-width:768px){ .abm-gallery-player .gallery-media.vertical { max-width:min(100%,360px); } }
    `}</style>
    {youtubeId ? <div className={`gallery-media ${short?'vertical':'horizontal'}`}>
      <iframe key={youtubeId} src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&playsinline=1`} title={cur.title||'Vídeo da associação'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
    </div> : direct && failed!==key ? <div className="gallery-media"><video key={key} src={direct} poster={cur.image_url||undefined} controls playsInline preload="metadata" onError={()=>setFailed(key)} /></div> : cur.image_url ? <div className="gallery-media"><img src={cur.image_url} alt={cur.title||'Foto da galeria'} loading="lazy" /></div> : <div className="gallery-media gallery-fallback">{direct?<a href={direct} target="_blank" rel="noopener noreferrer">Abrir vídeo</a>:'Mídia indisponível'}</div>}
    <div className="gallery-copy">{cur.title&&<h3>{cur.title}</h3>}{cur.caption&&<p>{cur.caption}</p>}{external&&<a href={external} target="_blank" rel="noopener noreferrer">{youtubeId?'Assistir também no YouTube':'Abrir vídeo original'}</a>}</div>
    {n>1&&<div className="gallery-controls"><button type="button" aria-label="Anterior" onClick={()=>setIndex(i=>(i%n-1+n)%n)}>‹</button><span aria-live="polite">{active+1} de {n}</span><button type="button" aria-label="Próximo" onClick={()=>setIndex(i=>(i+1)%n)}>›</button></div>}
  </div>;
}
