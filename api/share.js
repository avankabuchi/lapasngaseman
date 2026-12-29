// Server-rendered Open Graph page for each published news item.
// Social crawlers read these tags without executing the website's JavaScript.
const PROJECT_ID = 'lapas-ngaseman';
const API_KEY = process.env.FIREBASE_WEB_API_KEY || 'AIzaSyDbaiUDA5QLoSqf3d1WesqgCq-tBEiNAEc';

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
}

function readValue(value) {
  if (!value || typeof value !== 'object') return '';
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return value.integerValue;
  if ('doubleValue' in value) return value.doubleValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('nullValue' in value) return '';
  if ('mapValue' in value) return readFields(value.mapValue.fields || {});
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(readValue);
  return '';
}
function readFields(fields = {}) {
  const result = {};
  for (const [key, value] of Object.entries(fields)) result[key] = readValue(value);
  return result;
}
function absoluteHttpUrl(value, origin) {
  if (!value || typeof value !== 'string') return '';
  try {
    const url = new URL(value, origin);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}
function getOrigin(req) {
  const configured = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, '');
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const protocol = req.headers['x-forwarded-proto'] || 'https';
  return `${protocol}://${host}`;
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).send('Method Not Allowed');
  }
  const id = typeof req.query?.id === 'string' ? req.query.id.trim() : '';
  if (!id || id.length > 150 || id.includes('/')) return res.status(400).send('ID berita tidak valid.');

  const origin = getOrigin(req);
  const shareUrl = `${origin}/berita/${encodeURIComponent(id)}`;
  const appUrl = `${origin}/?berita=${encodeURIComponent(id)}`;
  const fallbackImage = `${origin}/logo-instansi.png`;

  try {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/news/${encodeURIComponent(id)}?key=${encodeURIComponent(API_KEY)}`;
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000)
    });
    if (response.status === 404) return res.status(404).send('Berita tidak ditemukan.');
    if (!response.ok) throw new Error(`Firestore merespons HTTP ${response.status}`);
    const document = await response.json();
    const news = readFields(document.fields || {});
    if (news.status !== 'published') return res.status(404).send('Berita tidak tersedia.');

    const title = String(news.title || 'Berita Lapas Kelas IIA Ngaseman').trim();
    const description = String(news.summary || news.body || 'Informasi resmi Lapas Kelas IIA Ngaseman – Nusakambangan.').replace(/\s+/g, ' ').trim().slice(0, 280);
    const image = absoluteHttpUrl(news.imageUrl, origin) || fallbackImage;
    const imageAlt = String(news.imageAlt || title).trim();
    const html = `<!doctype html>
<html lang="id"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)} | Lapas Kelas IIA Ngaseman</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${escapeHtml(shareUrl)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Lapas Kelas IIA Ngaseman">
<meta property="og:locale" content="id_ID">
<meta property="og:url" content="${escapeHtml(shareUrl)}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:image" content="${escapeHtml(image)}">
<meta property="og:image:secure_url" content="${escapeHtml(image)}">
<meta property="og:image:alt" content="${escapeHtml(imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${escapeHtml(image)}">
<meta name="robots" content="index,follow,max-image-preview:large">
</head><body>
<main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p><img src="${escapeHtml(image)}" alt="${escapeHtml(imageAlt)}" style="max-width:100%;height:auto"><p><a href="${escapeHtml(appUrl)}">Buka berita di website Lapas Ngaseman</a></p></main>
<script>window.location.replace(${JSON.stringify(appUrl)});</script>
</body></html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=180, stale-while-revalidate=300');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(200).send(html);
  } catch (error) {
    console.error('share-preview:', error);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).send(`<!doctype html><html lang="id"><meta charset="utf-8"><title>Berita sementara tidak tersedia</title><body><p>Preview berita sementara tidak dapat dimuat. <a href="${escapeHtml(appUrl)}">Buka website Lapas Ngaseman</a>.</p><script>window.location.replace(${JSON.stringify(appUrl)});</script></body></html>`);
  }
};
