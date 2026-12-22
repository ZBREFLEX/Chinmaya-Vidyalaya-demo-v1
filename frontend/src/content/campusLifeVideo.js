export function youtubeVideoId(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'youtu.be') return url.pathname.split('/').filter(Boolean)[0] || '';
    if (!['youtube.com', 'youtube-nocookie.com', 'm.youtube.com'].includes(host)) return '';
    if (url.pathname === '/watch') {
      const id = url.searchParams.get('v') || '';
      return /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : '';
    }
    return url.pathname.match(/^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{6,20})/)?.[1] || '';
  } catch { return ''; }
}
