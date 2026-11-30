'use client';

import { addCarousel, updateCarousel } from './actions';

type Item = { id: string | number; title: string; caption: string; image_url: string; video_url: string; youtube_id: string };

const box: React.CSSProperties = { display: 'grid', gap: 14, padding: 16, border: '1px solid #e6ece8', borderRadius: 16, background: '#fff' };
const inp: React.CSSProperties = { width: '100%', padding: '12px 14px', border: '1px solid #d9e3de', borderRadius: 12, background: '#fff' };

export default function CarouselForm({ item }: { item?: Item }) {
  const action = item ? updateCarousel : addCarousel;

  return (
    <form action={action} style={box}>
      {item && <input type="hidden" name="id" defaultValue={String(item.id)} />}
      <label className="field">
        <span>Título</span>
        <input name="title" defaultValue={item?.title || ''} placeholder="Ex.: Ação social no bairro" style={inp} />
      </label>
      <label className="field">
        <span>Legenda</span>
        <textarea name="caption" defaultValue={item?.caption || ''} placeholder="Texto complementar do slide" style={{ ...inp, minHeight: 90 }} />
      </label>
      <label className="field">
        <span>Imagem (opcional)</span>
        <input name="image_url" defaultValue={item?.image_url || ''} placeholder="/api/media/arquivo.jpg" style={inp} />
      </label>
      <label className="field">
        <span>Link do YouTube (opcional)</span>
        <input
          name="video_url"
          defaultValue={item?.video_url || (item?.youtube_id ? `https://www.youtube.com/watch?v=${item.youtube_id}` : '')}
          placeholder="https://www.youtube.com/watch?v=... ou https://www.youtube.com/shorts/..."
          style={inp}
        />
        <small className="small" style={{ color: '#5f716b' }}>
          Aceita vídeos normais, links encurtados (youtu.be) e também Shorts do YouTube.
        </small>
      </label>
      <button className="btn" type="submit">{item ? 'Salvar alterações' : 'Adicionar item'}</button>
    </form>
  );
}
