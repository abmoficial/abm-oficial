'use server';

import { revalidatePath } from 'next/cache';
import { pool } from '../../lib/db';
import { requireArea } from '../../lib/auth';
import { safeVideoUrl, youtubeMedia } from '../../lib/gallery-media';

function readText(fd: FormData, field: string, max: number) {
  return String(fd.get(field) ?? '').trim().slice(0, max);
}

function imageAddress(value: string) {
  if (!value) return '';
  if (/^\/uploads\/(?!\/)[^?#\\]+$/.test(value)) return value;
  return safeVideoUrl(value);
}

// Também valida no servidor, independentemente do formulário.
export async function saveGalleryItem(fd: FormData) {
  const a = await requireArea('carousel');
  const id = readText(fd, 'id', 20);
  if (id && (!/^[1-9]\d{0,18}$/.test(id) || BigInt(id) > BigInt('9223372036854775807'))) {
    throw new Error('Item inválido.');
  }
  const title = readText(fd, 'title', 160);
  const caption = readText(fd, 'caption', 500);
  const rawImage = readText(fd, 'image_url', 500);
  const image = imageAddress(rawImage);
  const video = readText(fd, 'video_url', 500);
  const youtube = youtubeMedia(video);

  if (rawImage && !image) throw new Error('Endereço da imagem inválido.');
  if (video && !youtube) {
    const direct = safeVideoUrl(video);
    if (!direct) throw new Error('Informe um link válido de vídeo.');
    const host = new URL(direct).hostname.toLowerCase();
    if (host === 'youtu.be' || host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtube-nocookie.com' || host.endsWith('.youtube-nocookie.com')) {
      throw new Error('Informe o link completo de um vídeo ou Short do YouTube.');
    }
  }
  if (!image && !video) throw new Error('Envie uma imagem ou informe um vídeo.');

  const values = [title, caption, image, video, youtube?.id || ''];
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    let itemId = id;
    if (id) {
      const result = await client.query(
        `UPDATE carousel_items SET title=$1,caption=$2,image_url=$3,video_url=$4,youtube_id=$5 WHERE id=$6 RETURNING id`,
        [...values, id]
      );
      if (!result.rowCount) throw new Error('Item não encontrado.');
    } else {
      const result = await client.query(
        `INSERT INTO carousel_items(title,caption,image_url,video_url,youtube_id,sort_order)
         VALUES($1,$2,$3,$4,$5,COALESCE((SELECT MAX(sort_order)+1 FROM carousel_items),1)) RETURNING id`,
        values
      );
      itemId = String(result.rows[0].id);
    }
    await client.query(
      'INSERT INTO audit_logs(actor_id,action,details) VALUES($1,$2,$3)',
      [a.id, id ? 'carousel.update' : 'carousel.create', JSON.stringify({ id: itemId })]
    );
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => undefined);
    console.error('Gallery save failed:', err instanceof Error ? err.message : 'Unknown error');
    throw new Error('Não foi possível salvar o item da galeria.');
  } finally {
    client.release();
  }
  revalidatePath('/');
  revalidatePath('/admin');
}
