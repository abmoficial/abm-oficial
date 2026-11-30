'use client';

import { useRef, useState } from 'react';

const LIMIT = 20;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
// Leave room for multipart overhead on Vercel Functions.
const MAX_BYTES = 4 * 1024 * 1024;

export default function HeroImagesField({
  initialImages = [],
  onBusyChange,
}: {
  initialImages?: string[];
  onBusyChange?: (busy: boolean) => void;
}) {
  const [images, setImages] = useState(() => [...new Set(initialImages.filter(Boolean))].slice(0, LIMIT));
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const uploading = useRef(false);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length || uploading.current) return;
    const remaining = LIMIT - images.length;
    if (files.length > remaining) {
      setError(`Selecione no máximo ${remaining} imagem(ns) adicional(is).`);
      return;
    }
    uploading.current = true;
    setBusy(true);
    onBusyChange?.(true);
    setError('');
    const failures: string[] = [];
    try {
      for (const [index, file] of files.entries()) {
        setProgress(`Enviando ${index + 1} de ${files.length}...`);
        if (!ACCEPTED.includes(file.type) || file.size > MAX_BYTES || file.size < 12) {
          failures.push(`${file.name}: formato inválido ou tamanho fora do limite de 4 MB.`);
          continue;
        }
        try {
          const fd = new FormData();
          fd.append('file', file);
          const response = await fetch('/api/upload', { method: 'POST', body: fd });
          const data = await response.json();
          if (!response.ok || typeof data.url !== 'string' || !data.url) {
            throw new Error(data.error || 'Falha no envio');
          }
          setImages(previous => [...new Set([...previous, data.url as string])].slice(0, LIMIT));
        } catch (err) {
          failures.push(`${file.name}: ${err instanceof Error ? err.message : 'Falha no envio'}`);
        }
      }
    } finally {
      uploading.current = false;
      setBusy(false);
      setProgress('');
      onBusyChange?.(false);
      setError(failures.join('\n'));
    }
  }

  function move(index: number, delta: number) {
    setImages(previous => {
      const target = index + delta;
      if (target < 0 || target >= previous.length) return previous;
      const next = [...previous];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div className="field" style={{ color: 'var(--texto)' }}>
      <label htmlFor="hero-images-upload" style={{ color: 'var(--texto-claro)', fontWeight: 600 }}>
        Imagens do banner (Hero)
      </label>
      <p className="small muted">{images.length}/{LIMIT} imagens. JPG, PNG, WEBP ou GIF, até 4 MB por arquivo.</p>
      <input id="hero-images-upload" type="file" multiple
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={onFiles} disabled={busy || images.length >= LIMIT}
        style={{ background: '#fff', color: 'var(--texto)', border: '1px solid #c9d4ce', padding: 10 }} />
      <input type="hidden" name="hero_images_present" value="1" />
      {images.map(url => <input key={url} type="hidden" name="hero_images" value={url} />)}
      {busy && <p role="status" className="small muted">{progress}</p>}
      {error && <p role="alert" style={{ color: '#a00', whiteSpace: 'pre-wrap' }}>{error}</p>}
      <div style={{ display: 'grid', gap: 10 }}>
        {images.map((url, index) => (
          <div key={url} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, border: '1px solid #e2e8e6', borderRadius: 12, padding: 10 }}>
            <img src={url} alt={`Banner ${index + 1}`} style={{ width: 100, height: 70, objectFit: 'contain', background: '#f5f5f5', borderRadius: 8 }} />
            <div style={{ flex: 1, minWidth: 140 }}>
              <strong>Imagem {index + 1}{index === 0 ? ' — principal' : ''}</strong>
              <div className="actions" style={{ marginTop: 6 }}>
                <button type="button" disabled={busy || index === 0} className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => move(index, -1)} aria-label={`Mover imagem ${index + 1} para cima`}>↑</button>
                <button type="button" disabled={busy || index === images.length - 1} className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => move(index, 1)} aria-label={`Mover imagem ${index + 1} para baixo`}>↓</button>
                <button type="button" disabled={busy} className="btn" style={{ background: '#fee', color: '#a00', padding: '6px 10px' }} onClick={() => setImages(previous => previous.filter(item => item !== url))}>Remover</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="small muted">Clique em Salvar tudo ao concluir. Remover uma imagem aqui retira sua referência do banner, sem apagar o arquivo do armazenamento.</p>
    </div>
  );
}
