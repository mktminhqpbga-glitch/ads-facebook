import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./public/', import.meta.url));
const token = process.env.META_AD_LIBRARY_TOKEN;
const version = process.env.META_GRAPH_VERSION || 'v27.0';
const countries = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' '));
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const fields = 'id,page_id,page_name,ad_creative_bodies,ad_creative_link_titles,ad_delivery_start_time,ad_delivery_stop_time,publisher_platforms';

function json(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(data));
}

async function search(searchParams, response) {
  if (!token) return json(response, 503, { error: 'Chưa cấu hình quyền truy cập Meta Ad Library API.' });

  const query = searchParams.get('q')?.trim() || '';
  const country = searchParams.get('country') || '';
  const status = searchParams.get('status') || 'ALL';
  const media = searchParams.get('media') || 'ALL';
  const platform = searchParams.get('platform') || '';
  const cursor = searchParams.get('after') || '';
  if (!query || query.length > 100 || !countries.has(country) ||
      !['ALL', 'ACTIVE', 'INACTIVE'].includes(status) ||
      !['ALL', 'IMAGE', 'VIDEO'].includes(media) ||
      !['', 'FACEBOOK', 'INSTAGRAM'].includes(platform) ||
      (cursor && !/^[\w=+/-]{1,2048}$/.test(cursor))) {
    return json(response, 400, { error: 'Hãy nhập từ khóa hợp lệ và chọn một quốc gia EU.' });
  }

  const params = new URLSearchParams({
    fields,
    ad_type: 'ALL',
    search_terms: query,
    ad_reached_countries: JSON.stringify([country]),
    ad_active_status: status,
    media_type: media,
    limit: '24',
  });
  if (platform) params.set('publisher_platforms', platform);
  if (cursor) params.set('after', cursor);
  try {
    const url = new URL('/' + version + '/ads_archive', 'https://graph.facebook.com');
    url.search = params;
    const upstream = await fetch(url, {
      headers: { Authorization: 'Bearer ' + token },
      signal: AbortSignal.timeout(12000),
    });
    const payload = await upstream.json();
    if (!upstream.ok || !Array.isArray(payload.data)) {
      const throttled = upstream.status === 429 || [4, 17, 32, 613].includes(payload.error?.code);
      const denied = [10, 190, 200].includes(payload.error?.code);
      const error = throttled ? 'Meta đang giới hạn lượt truy vấn. Hãy thử lại sau.'
        : denied ? 'Meta từ chối quyền truy cập. Hãy kiểm tra token và quyền Ad Library API.'
        : 'Meta chưa trả về kết quả. Hãy thử lại hoặc mở Thư viện Meta.';
      return json(response, throttled ? 429 : 502, { error });
    }
    const ads = payload.data.filter(row => /^\d+$/.test(row.id)).map(row => ({
      id: row.id,
      source: 'meta',
      brand: row.page_name || 'Trang Meta',
      title: row.ad_creative_link_titles?.[0] || 'Quảng cáo Meta',
      description: row.ad_creative_bodies?.[0] || '',
      date: row.ad_delivery_start_time?.slice(0, 10) || '',
      status: status !== 'ALL' ? status : Date.parse(row.ad_delivery_stop_time) < Date.now() ? 'INACTIVE' : 'UNKNOWN',
      platforms: row.publisher_platforms || [],
      country,
    }));
    return json(response, 200, { ads, after: payload.paging?.next ? payload.paging?.cursors?.after || null : null });
  } catch {
    return json(response, 502, { error: 'Không kết nối được với Meta. Hãy thử lại sau.' });
  }
}

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    if (request.method !== 'GET' && request.method !== 'HEAD') return json(response, 405, { error: 'Phương thức không được hỗ trợ.' });
    if (url.pathname === '/api/config') return json(response, 200, { metaEnabled: Boolean(token) });
    if (url.pathname === '/api/ads') return await search(url.searchParams, response);

    const path = resolve(root, decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html');
    if (!path.startsWith(resolve(root) + sep) || !mime[extname(path)]) return json(response, 404, { error: 'Không tìm thấy trang.' });
    const body = await readFile(path);
    response.writeHead(200, { 'Content-Type': mime[extname(path)], 'X-Content-Type-Options': 'nosniff' });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    return json(response, error.code === 'ENOENT' ? 404 : 400, { error: 'Không tìm thấy tài nguyên.' });
  }
}).listen(Number(process.env.PORT || 3000), '0.0.0.0');
