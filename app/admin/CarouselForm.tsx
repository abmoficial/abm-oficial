'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { saveGalleryItem } from './gallery-actions';
import { safeVideoUrl, youtubeMedia } from '../../lib/gallery-media';

type Item = {
  id: string;
  title?: string | null;
  caption?: string | null;
  image_url?: string | null;
  video_url?: string | null;
  youtube_id?: string | null;
};

const inp = { background: '#fff', color: 'var(--texto)', border: '1px solid #c9d4ce' } as const;

export default function CarouselForm({ item }: { item?: Item } = {}) {
  const router = useRouter();
  const editing = Boolean(item);
  const initialVideo = item?.video_url || (item?.youtube_id ? `https://www.youtube.com/watch?v=${item.youtube_id}` : '');
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(item?.title || '');
  const [caption, setCaption] = useState(item?.caption || '');
  const [imageUrl, setImageUrl] = useState(item?.image_url || '');
  const [videoUrl, setVideoUrl] = useState(initialVideo);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const youtube = youtubeMedia(videoUrl);
  const direct = safeVideoUrl(videoUrl);
  const host = direct ? new URL(direct).hostname.toLowerCase() : '';
  const youtubeHost = host === 'youtu.be' || host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtube-nocookie.com' || host.endsWith('.youtube-nocookie.com');
  const validVideo = !videoUrl.trim() || Boolean(youtube || (direct && !youtubeHost));
  const busy = uploading || saving;
  const canSave = !busy && validVideo && Boolean(imageUrl || videoUrl.trim());

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || busy) return;
    setError(''); setSuccess('');
    if (file.size > 4 * 1024 * 1024) { setError('Selecione uma imagem de até 4 MB.'); return; }
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const r = await fetch('/api/upload', { method: 'POST', body: fd });
      const j = await r.json();
      if (!r.ok || typeof j.url !== 'string') throw new Error(j.error || 'Falha no upload');
      setImageUrl(j.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha no upload');
    } finally { setUploading(false); }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSave) return;
    setError(''); setSuccess(''); setSaving(true);
    const fd = new FormData();
    if (item) fd.set('id', item.id);
    fd.set('title', title);
    fd.set('caption', caption);
    fd.set('image_url', imageUrl);
    fd.set('video_url', videoUrl.trim());
    try {
      await saveGalleryItem(fd);
      if (!editing) { setTitle(''); setCaption(''); setImageUrl(''); setVideoUrl(''); }
      setSuccess(editing ? 'Alterações salvas com sucesso.' : 'Item adicionado à galeria.');
      router.refresh();
    } catch {
      setError('Não foi possível salvar. Confira os dados, a conexão e suas permissões.');
    } finally { setSaving(false); }
  }

  function cancel() {
    setTitle(item?.title || ''); setCaption(item?.caption || '');
    setImageUrl(item?.image_url || ''); setVideoUrl(initialVideo);
    setError(''); setSuccess(''); setOpen(false);
  }

  if (editing && !open) return (
    <div style={{ marginTop: 12 }}>
      <button type="button" className="btn btn-outline" onClick={() => { setOpen(true); setSuccess(''); }}>Editar</button>
    </div>
  );

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 10, maxWidth: 560, ...(editing ? { marginTop: 16, paddingTop: 16, borderTop: '1px solid #e2e8e6' } : {}) }}>
      {editing && <h4 style={{ color: 'var(--verde-escuro)' }}>Editar item da galeria</h4>}
      <label className="field" style={{ color: 'var(--texto)' }}>
        <span>Título (opcional)</span>
        <input name="title" value={title} onChange={e => setTitle(e.target.value)} maxLength={160} style={inp} disabled={saving} />
      </label>
      <label className="field" style={{ color: 'var(--texto)' }}>
        <span>Legenda (opcional)</span>
        <textarea name="caption" value={caption} onChange={e => setCaption(e.target.value)} rows={2} maxLength={500} style={inp} disabled={saving} />
      </label>
      <label className="field" style={{ color: 'var(--texto)' }}>
        <span>{editing ? 'Substituir imagem ou capa (opcional)' : 'Enviar imagem'}</span>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFile} disabled={busy} style={{ ...inp, padding: 10 }} />
      </label>
      {uploading && <p role="status" className="muted small">Enviando imagem...</p>}
      {imageUrl && <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <img src={imageUrl} alt="Imagem cadastrada" style={{ width: 120, height: 68, objectFit: 'contain', borderRadius: 8 }} />
        <button type="button" className="btn btn-outline" disabled={busy} onClick={() => setImageUrl('')}>Remover imagem</button>
      </div>}
      <label className="field" style={{ color: 'var(--texto)' }}>
        <span>Link de vídeo ou YouTube Shorts</span>
        <input name="video_url" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} maxLength={500} placeholder="https://www.youtube.com/shorts/..." style={inp} disabled={saving} />
        <small className="muted">Aceita YouTube, Shorts, youtu.be, lives e links HTTPS de arquivos de vídeo.</small>
      </label>
      {youtube && <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <img src={`https://i.ytimg.com/vi/${youtube.id}/mqdefault.jpg`} alt="Miniatura do vídeo" style={{ width: 120, aspectRatio: '16/9', objectFit: 'cover', borderRadius: 8 }} />
        <span className="success small">{youtube.vertical ? 'Short vertical identificado' : 'Vídeo do YouTube identificado'}</span>
      </div>}
      {!validVideo && <p role="alert" style={{ color: '#a00' }}>Informe um link válido de vídeo.</p>}
      {error && <p role="alert" style={{ color: '#a00' }}>{error}</p>}
      {success && <p role="status" className="success">{success}</p>}
      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={!canSave}>{saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Adicionar à galeria'}</button>
        {editing && <button type="button" className="btn btn-outline" disabled={busy} onClick={cancel}>Fechar edição</button>}
      </div>
    </form>
  );
}
