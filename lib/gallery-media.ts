export function youtubeMedia(value: string | null | undefined) {
  try {
    const u = new URL((value || '').trim());
    if (!['https:', 'http:'].includes(u.protocol)) return null;
    const host = u.hostname.toLowerCase();
    const parts = u.pathname.split('/').filter(Boolean);
    let id = '';
    let vertical = false;
    if (host === 'youtu.be') id = parts[0] || '';
    else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'www.youtube-nocookie.com', 'youtube-nocookie.com'].includes(host)) {
      vertical = parts[0] === 'shorts';
      id = u.searchParams.get('v') || (['shorts', 'embed', 'live', 'v'].includes(parts[0]) ? parts[1] || '' : '');
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? { id, vertical } : null;
  } catch { return null; }
}

export function safeVideoUrl(value: string | null | undefined) {
  try {
    const url = new URL((value || '').trim());
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}
