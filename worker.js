// Cloudflare Worker: 株価取得の中継（Yahoo Financeのチャート用エンドポイントだけを中継します）
export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    const target = new URL(request.url).searchParams.get('url');
    if (!target) return new Response('url parameter is required', { status: 400, headers: cors });
    let t;
    try { t = new URL(target); } catch (e) { return new Response('bad url', { status: 400, headers: cors }); }
    const okHost = /^query[12]\.finance\.yahoo\.com$/.test(t.hostname);
    if (t.protocol !== 'https:' || !okHost || !t.pathname.startsWith('/v8/finance/chart/')) {
      return new Response('forbidden', { status: 403, headers: cors });
    }
    const r = await fetch(t.toString(), {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; StockFlip)', 'Accept': 'application/json' },
      cf: { cacheTtl: 60, cacheEverything: true },
    });
    const headers = new Headers(cors);
    headers.set('Content-Type', r.headers.get('Content-Type') || 'application/json');
    headers.set('Cache-Control', 'public, max-age=60');
    return new Response(r.body, { status: r.status, headers });
  },
};
