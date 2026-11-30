'use client';

import { useEffect, useMemo, useState } from 'react';

type Item = {
  id: number;
  title: string;
  caption: string;
  image_url: string;
  video_url: string;
  youtube_id: string;
  link_url: string;
};

export default function Carousel({ items }: { items: Item[] }) {
  const [idx, setIdx] = useState(0);
  const n = items.length;

  const active = idx % Math.max(n, 1);
  const cur = items[active];

  const isVideo = Boolean(cur?.youtube_id);
  const isShort = useMemo(() => isYouTubeShort(cur), [cur]);

  useEffect(() => {
    if (n <= 1 || isVideo) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % n), 5500);
    return () => clearInterval(t);
  }, [n, isVideo]);

  if (!n) return null;

  const thumb = cur.youtube_id
    ? `https://img.youtube.com/vi/${cur.youtube_id}/hqdefault.jpg`
    : '';

  return (
    <div className="gallery-carousel-shell">
      <div className="gallery-stage">
        {cur.youtube_id ? (
          isShort ? (
            <div
              className="gallery-short-stage"
              style={{ backgroundImage: `url(${thumb})` }}
            >
              <div className="gallery-short-overlay" />
              <div className="gallery-short-frame">
                <iframe
                  key={`${cur.youtube_id}-short`}
                  src={`https://www.youtube.com/embed/${cur.youtube_id}?rel=0&playsinline=1&modestbranding=1`}
                  title={cur.title || 'Short do YouTube'}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          ) : (
            <div className="gallery-video-stage">
              <iframe
                key={cur.youtube_id}
                src={`https://www.youtube.com/embed/${cur.youtube_id}?rel=0&playsinline=1&modestbranding=1`}
                title={cur.title || 'Vídeo'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )
        ) : cur.image_url ? (
          <img
            src={cur.image_url}
            alt={cur.title || 'Galeria'}
            className="gallery-image"
          />
        ) : (
          <div className="gallery-empty-state">🎬</div>
        )}

        {(cur.title || cur.caption) && (
          <div className="gallery-caption">
            {cur.title && <h3>{cur.title}</h3>}
            {cur.caption && <p>{cur.caption}</p>}
          </div>
        )}

        {n > 1 && (
          <>
            <button
              type="button"
              aria-label="Anterior"
              onClick={() => setIdx((i) => (i - 1 + n) % n)}
              className="gallery-nav gallery-nav-left"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Próximo"
              onClick={() => setIdx((i) => (i + 1) % n)}
              className="gallery-nav gallery-nav-right"
            >
              ›
            </button>
          </>
        )}
      </div>

      {n > 1 && (
        <div className="gallery-dots-bar">
          {items.map((item, i) => (
            <button
              key={`${item.id}-${i}`}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={() => setIdx(i)}
              className={i === active ? 'active' : ''}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function isYouTubeShort(item?: Item | null) {
  if (!item?.youtube_id) return false;
  const url = String(item.video_url || '').toLowerCase();
  return url.includes('/shorts/') || url.includes('youtube.com/shorts/');
}
