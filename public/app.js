const paths = {
  radar: '<circle cx="12" cy="12" r="2"/><path d="M16.25 7.75a6 6 0 1 0 1.62 5.49M19.1 4.9a10 10 0 1 0 2.82 8.35M12 12l8-8"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15 9-2 4-4 2 2-4 4-2Z"/>',
  bookmark: '<path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z"/>',
  external: '<path d="M13 5h6v6m0-6-9 9m8-1v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z"/>',
  media: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m3 16 4-4 4 4 4-6 6 7"/>',
  play: '<path d="m9 5 11 7-11 7V5Z"/>',
  activity: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  reset: '<path d="M4 7v5h5m-5 0a8 8 0 1 1 2 5"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  sort: '<path d="M8 4v16m-4-4 4 4 4-4m4 4V4m-4 4 4-4 4 4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
const get = id => document.getElementById(id);
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

const sampleData = [
  ['moc', 'Mộc Botanics', 'Da ẩm mượt mỗi ngày', 'Bộ chăm sóc dịu nhẹ với chiết xuất thực vật dành cho làn da thiếu ẩm.', 'skincare', 'green', 'VN', 'IMAGE', 'ACTIVE', ['FACEBOOK', 'INSTAGRAM']],
  ['stride', 'Stride Studio', 'Nhẹ bước, đi xa hơn', 'Đôi giày êm và thoáng khí cho những ngày di chuyển liên tục.', 'sneakers', 'purple', 'US', 'VIDEO', 'ACTIVE', ['FACEBOOK', 'INSTAGRAM']],
  ['nau', 'Nâu Roasters', 'Bắt đầu ngày mới với cold brew', 'Hạt rang vừa, vị cam nhẹ và hậu ngọt tự nhiên.', 'coffee', 'orange', 'VN', 'IMAGE', 'ACTIVE', ['FACEBOOK']],
  ['bep', 'Bếp Gọn', 'Thêm chỗ cho căn bếp nhỏ', 'Sắp xếp nguyên liệu và dụng cụ trong tầm tay với bộ khay mô-đun.', '', 'orange', 'VN', 'IMAGE', 'INACTIVE', ['FACEBOOK']],
  ['linen', 'Linen Atelier', 'Đồ linen cho ngày nắng', 'Các lớp vải nhẹ và thoáng dành cho những ngày đi dạo.', '', 'blue', 'FR', 'IMAGE', 'ACTIVE', ['INSTAGRAM']],
  ['form', 'Form Studio', 'Bắt đầu buổi tập tại nhà', 'Các động tác cơ bản với thảm yoga và dây kháng lực.', '', 'purple', 'DE', 'VIDEO', 'INACTIVE', ['FACEBOOK', 'INSTAGRAM']],
];
const samples = sampleData.map(([id, brand, title, description, image, color, country, media, status, platforms], index) => ({
  id, brand, title, description, image, color, country, media, status, platforms, source: 'demo',
  date: '2026-08-' + (26 - index * 2),
}));
const eu = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' ');
const regions = new Intl.DisplayNames(['vi'], { type: 'region' });
const localCountries = ['VN', 'US', 'GB', 'AU', 'CA', 'TH', 'SG', 'ID', 'MY', 'PH', 'JP', 'KR', ...eu];
const storageKey = 'adscope.collection.v1';
function key(ad) { return (ad.source === 'demo' ? 'demo:' : 'meta:') + ad.id; }
function readSaved() {
  try { return new Map(JSON.parse(localStorage.getItem(storageKey) || '[]')); }
  catch { return new Map(); }
}
let saved = readSaved();
let storageAvailable = true;
let view = 'explore';
let source = 'demo';
let metaEnabled = false;
let metaAds = [];
let nextCursor = null;
let request = null;
let loading = false;
let searched = false;
let errorMessage = '';
let toastTimer;

function escape(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function normalize(value) {
  return value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd');
}
function filters() {
  return { q: get('query').value.trim(), country: get('country').value, platform: get('platform').value, media: get('media').value, status: get('status').value };
}
function searchUrl() {
  const { q, country, platform, media, status } = filters();
  const url = new URL('https://www.facebook.com/ads/library/');
  url.search = new URLSearchParams({
    active_status: status.toLowerCase(),
    ad_type: 'all',
    country: country || 'ALL',
    media_type: media.toLowerCase(),
    is_targeted_country: 'false',
  });
  if (q) { url.searchParams.set('q', q); url.searchParams.set('search_type', 'keyword_unordered'); }
  if (platform) url.searchParams.set('publisher_platforms[0]', platform.toLowerCase());
  return url.href;
}
function updateMetaSearch() { get('meta-search').href = searchUrl(); }
function adUrl(id) { return 'https://www.facebook.com/ads/library/?id=' + encodeURIComponent(id); }
function countries() {
  const select = get('country');
  const old = select.value;
  const codes = localCountries;
  select.replaceChildren(new Option('Quốc gia', ''));
  for (const code of codes) select.add(new Option(regions.of(code), code));
  if (codes.includes(old)) select.value = old;
}
function filtersMatch(ad) {
  const { q, country, platform, media, status } = filters();
  const searchable = normalize([ad.brand, ad.title, ad.description].join(' '));
  return normalize(q).split(/\s+/).every(term => searchable.includes(term)) &&
    (!country || ad.country === country) && (!platform || ad.platforms.includes(platform)) &&
    (media === 'ALL' || ad.media === media) && (status === 'ALL' || ad.status === status);
}
function labelStatus(status) {
  return { ACTIVE: 'Đang chạy', INACTIVE: 'Đã dừng', UNKNOWN: 'Xem trên Meta' }[status] || 'Đã lưu liên kết';
}
function dateLabel(date) {
  if (!date) return 'Chưa có ngày chạy';
  return new Date(date + 'T00:00:00Z').toLocaleDateString('vi-VN', {timeZone:'UTC', day:'2-digit', month:'2-digit', year:'numeric'});
}
function platforms(ad) {
  const names = {FACEBOOK:'Facebook', INSTAGRAM:'Instagram', MESSENGER:'Messenger', AUDIENCE_NETWORK:'Audience Network', THREADS:'Threads', WHATSAPP:'WhatsApp'};
  return ad.platforms.map(p => names[String(p).toUpperCase()] || p).join(' · ');
}
function card(ad) {
  const id = escape(key(ad));
  const marked = saved.has(key(ad));
  const handle = ad.brand.split(/\s+/).slice(0, 2).map(word => word.charAt(0)).join('').toUpperCase();
  const image = ad.image ? '<img src="/images/' + escape(ad.image) + '.webp" alt="" loading="lazy">' : icon(ad.media === 'VIDEO' ? 'play' : 'media');
  const media = ad.media ? '<span class="media-badge">' + icon(ad.media === 'VIDEO' ? 'play' : 'media') + (ad.media === 'VIDEO' ? 'Video' : 'Hình ảnh') + '</span>' : '';
  return '<article class="card">' +
    '<div class="card-head"><span class="avatar ' + escape(ad.color || '') + '">' + escape(handle) + '</span><div class="card-brand"><strong>' + escape(ad.brand) + '</strong><small>' + escape(platforms(ad) || (ad.source === 'demo' ? 'Quảng cáo mẫu' : 'Thư viện Meta')) + '</small></div>' +
    '<button type="button" class="icon-button ' + (marked ? 'saved' : '') + '" data-save="' + id + '" aria-label="' + (marked ? 'Bỏ lưu quảng cáo' : 'Lưu quảng cáo') + '" aria-pressed="' + marked + '">' + icon('bookmark') + '</button></div>' +
    '<div class="creative">' + image + media + '</div>' +
    '<div class="card-body"><h3 class="card-title">' + escape(ad.title) + '</h3><p>' + escape(ad.description || (ad.source === 'demo' ? '' : 'Mở trên Meta để xem nội dung quảng cáo.')) + '</p></div>' +
    '<div class="card-footer"><span class="badge ' + (ad.status === 'ACTIVE' ? 'active' : '') + '">' + labelStatus(ad.status) + '</span><button type="button" class="detail-button" data-detail="' + id + '">Chi tiết ' + icon('arrow') + '</button></div></article>';
}
function empty(title, copy, action = '', symbol = 'search') {
  return '<div class="empty"><span class="dialog-icon">' + icon(symbol) + '</span><h3>' + title + '</h3><p>' + copy + '</p>' + action + '</div>';
}
function metaAction() {
  return '<a class="button secondary" href="' + escape(searchUrl()) + '" target="_blank" rel="noopener noreferrer">' + icon('external') + ' Mở Thư viện Meta</a>';
}
function render() {
  const exploring = view === 'explore';
  const demo = source === 'demo';
  get('search-label').textContent = !demo && !usesMetaApi() ? 'Mở trên Meta' : 'Tìm kiếm';
  get('search-panel').hidden = !exploring;
  get('source-strip').hidden = !exploring;
  get('crumb').textContent = exploring ? 'Khám phá' : 'Đã lưu';
  get('heading').firstChild.textContent = exploring ? 'Khám phá quảng cáo' : 'Quảng cáo đã lưu';
  get('intro-copy').textContent = exploring
    ? 'Tìm ý tưởng sáng tạo và theo dõi quảng cáo trên Facebook và Instagram.'
    : 'Xem lại các quảng cáo bạn đã chọn để tham khảo.';
  document.querySelectorAll('[data-view]').forEach(button => {
    const selected = button.dataset.view === view;
    button.classList.toggle('selected', selected);
    if (selected) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-source]').forEach(button => {
    const selected = button.dataset.source === source;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', selected);
  });
  get('saved-count').textContent = saved.size;
  get('results-heading').textContent = exploring ? (demo ? 'Quảng cáo mẫu' : 'Quảng cáo từ Meta') : 'Bộ sưu tập';
  get('results-note').textContent = exploring
    ? demo ? 'Dữ liệu minh họa để trải nghiệm tìm kiếm và lưu quảng cáo.'
      : 'API hỗ trợ quảng cáo thương mại đã phân phối tại EU. Mở Thư viện Meta để tra cứu ở Việt Nam.'
    : storageAvailable ? 'Bộ sưu tập được lưu trong trình duyệt này.' : 'Trình duyệt đang chặn lưu trữ. Bộ sưu tập chỉ tồn tại trong phiên này.';
  const ads = [...(!exploring ? saved.values() : demo ? samples.filter(filtersMatch) : metaAds)];
  const sort = get('sort').value;
  ads.sort((a, b) => sort === 'brand' ? a.brand.localeCompare(b.brand, 'vi') : sort === 'old' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
  get('result-count').textContent = ads.length + ' quảng cáo';
  get('load-more').hidden = !exploring || demo || !nextCursor;
  get('load-more').disabled = loading;
  if (ads.length) {
    get('ad-grid').innerHTML = ads.map(card).join('') + (exploring && !demo && errorMessage ? empty('Chưa tải thêm được quảng cáo', escape(errorMessage), metaAction()) : '');
    return;
  }
  if (!exploring) {
    get('ad-grid').innerHTML = empty('Chưa có quảng cáo đã lưu', 'Lưu từ kết quả tìm kiếm hoặc thêm liên kết quảng cáo trực tiếp từ Thư viện Meta.', '<button type="button" class="button primary" data-add>' + icon('plus') + ' Thêm liên kết</button>', 'bookmark');
    return;
  }
  if (demo) get('ad-grid').innerHTML = empty('Không tìm thấy quảng cáo mẫu', 'Thử từ khóa khác hoặc đặt lại bộ lọc.', '<button type="button" class="button secondary" data-reset>Đặt lại bộ lọc</button>');
  else if (!usesMetaApi()) get('ad-grid').innerHTML = empty('Tra cứu trực tiếp trên Meta', metaEnabled ? 'Bạn có thể chọn một quốc gia EU để xem kết quả ngay trong app, hoặc mở Thư viện Meta để tìm ở thị trường khác.' : 'App chưa được cấp quyền Meta Ad Library API. Bạn có thể mở kết quả trên Meta rồi sao chép liên kết quảng cáo để lưu trong Adscope.', metaAction(), 'globe');
  else if (loading) get('ad-grid').innerHTML = empty('Đang tìm quảng cáo', 'Đang chờ kết quả từ Meta.');
  else if (errorMessage) get('ad-grid').innerHTML = empty('Chưa lấy được kết quả', escape(errorMessage), metaAction());
  else if (searched) get('ad-grid').innerHTML = empty('Không tìm thấy quảng cáo', 'Thử thay đổi từ khóa hoặc bộ lọc.', metaAction());
  else get('ad-grid').innerHTML = empty('Tìm quảng cáo trong EU', 'Nhập từ khóa rồi bấm Tìm kiếm để xem quảng cáo phân phối tại quốc gia EU đã chọn.', metaAction());
}
function clearMeta() {
  request?.abort();
  request = null;
  loading = false;
  metaAds = [];
  nextCursor = null;
  searched = false;
  errorMessage = '';
}
function usesMetaApi() {
  return metaEnabled && eu.includes(get('country').value);
}
async function searchMeta(append = false) {
  if (!metaEnabled) { render(); return; }
  const selected = filters();
  if (!append) clearMeta();
  if (!selected.q || selected.q.length > 100 || !eu.includes(selected.country)) {
    errorMessage = 'Hãy nhập từ khóa tối đa 100 ký tự và chọn quốc gia EU.';
    render();
    return;
  }
  const controller = new AbortController();
  request = controller;
  loading = true;
  errorMessage = '';
  render();
  try {
    const params = new URLSearchParams(selected);
    if (append && nextCursor) params.set('after', nextCursor);
    const response = await fetch('/api/ads?' + params, { signal: controller.signal });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Không tải được dữ liệu.');
    if (request !== controller) return;
    metaAds = [...new Map([...metaAds, ...result.ads].map(ad => [key(ad), ad])).values()];
    nextCursor = result.after;
    searched = true;
  } catch (error) {
    if (request !== controller) return;
    errorMessage = error instanceof TypeError ? 'Mất kết nối. Hãy thử lại.' : error.message;
  } finally {
    if (request === controller) {
      request = null;
      loading = false;
      render();
    }
  }
}
function reset() {
  get('search-form').reset();
  clearMeta();
  updateMetaSearch();
  render();
}
function saveCollection() {
  try { localStorage.setItem(storageKey, JSON.stringify([...saved])); }
  catch { storageAvailable = false; }
}
function notify(message) {
  const toast = get('toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.hidden = true, 2600);
}
function toggleSaved(ad) {
  const id = key(ad);
  const removing = saved.has(id);
  if (removing) saved.delete(id);
  else saved.set(id, ad);
  saveCollection();
  render();
  notify(removing ? 'Đã bỏ lưu quảng cáo.' : storageAvailable ? 'Đã lưu vào bộ sưu tập.' : 'Đã lưu cho phiên hiện tại.');
}
function openDetails(ad) {
  const real = ad.source !== 'demo';
  get('details-content').innerHTML = '<div class="dialog-content"><button class="close icon-button" type="button" data-close aria-label="Đóng">' + icon('close') + '</button>' +
    '<span class="dialog-icon">' + icon('media') + '</span><h2>' + escape(ad.title) + '</h2><p>' + escape(ad.description || (real ? 'Xem nội dung gốc trong Thư viện quảng cáo Meta.' : 'Quảng cáo minh họa.')) + '</p>' +
    (ad.image ? '<img src="/images/' + escape(ad.image) + '.webp" alt="Ảnh minh họa quảng cáo">' : '') +
    '<dl><dt>Thương hiệu</dt><dd>' + escape(ad.brand) + '</dd><dt>Nguồn</dt><dd>' + (real ? 'Thư viện Meta' : 'Dữ liệu minh họa') + '</dd>' +
    (ad.date ? '<dt>Bắt đầu chạy</dt><dd>' + escape(dateLabel(ad.date)) + '</dd>' : '') +
    (ad.country ? '<dt>Quốc gia</dt><dd>' + escape(regions.of(ad.country)) + '</dd>' : '') +
    '<dt>Trạng thái</dt><dd>' + labelStatus(ad.status) + '</dd>' +
    (real ? '<dt>ID thư viện</dt><dd>' + escape(ad.id) + '</dd>' : '') +
    '</dl><div class="dialog-actions"><button class="button secondary" type="button" data-save="' + escape(key(ad)) + '">' + icon('bookmark') + (saved.has(key(ad)) ? ' Bỏ lưu' : ' Lưu quảng cáo') + '</button>' +
    (real ? '<a class="button primary" href="' + adUrl(ad.id) + '" target="_blank" rel="noopener noreferrer">' + icon('external') + ' Xem trên Meta</a>' : '') + '</div></div>';
  if (!get('details').open) get('details').showModal();
}
function openImport() {
  get('import-form').reset();
  get('import-error').hidden = true;
  get('import-dialog').showModal();
}
function parseAdId(value) {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || !['www.facebook.com','facebook.com','m.facebook.com'].includes(url.hostname) ||
        url.username || url.password || url.port || !/^\/ads\/library\/?$/.test(url.pathname)) return null;
    const id = url.searchParams.get('id');
    return /^\d{1,32}$/.test(id || '') ? id : null;
  } catch { return null; }
}
get('import-form').addEventListener('submit', event => {
  event.preventDefault();
  const id = parseAdId(get('ad-url').value);
  if (!id) {
    get('import-error').textContent = 'Hãy dùng liên kết dạng facebook.com/ads/library/?id=… với ID quảng cáo hợp lệ.';
    get('import-error').hidden = false;
    return;
  }
  const existing = saved.get('meta:' + id);
  const brand = get('ad-brand').value.trim();
  const ad = existing || { id, source: 'link', title: 'Quảng cáo #' + id, description: '', date: '', platforms: [] };
  saved.set(key(ad), { ...ad, brand: brand || ad.brand || 'Trang Meta' });
  saveCollection();
  get('import-dialog').close();
  view = 'saved';
  render();
  notify(storageAvailable ? 'Đã lưu liên kết quảng cáo.' : 'Đã lưu liên kết cho phiên hiện tại.');
});
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-close')) { button.closest('dialog').close(); return; }
  if (button.dataset.view) { view = button.dataset.view; render(); return; }
  if (button.dataset.source) {
    if (source !== button.dataset.source) { source = button.dataset.source; clearMeta(); countries(); updateMetaSearch(); render(); }
    return;
  }
  if (button.id === 'open-import' || button.hasAttribute('data-add')) { openImport(); return; }
  if (button.id === 'reset-filters' || button.hasAttribute('data-reset')) { reset(); return; }
  if (button.id === 'load-more') { searchMeta(true); return; }
  const id = button.dataset.save || button.dataset.detail;
  if (!id) return;
  const ad = [...samples, ...metaAds].find(item => key(item) === id) || saved.get(id);
  if (!ad) return;
  if (button.dataset.save) {
    const inDialog = Boolean(button.closest('dialog'));
    toggleSaved(ad);
    if (inDialog) {
      openDetails(ad);
      get('details').querySelector('[data-save]').focus();
    } else {
      const replacement = [...get('ad-grid').querySelectorAll('[data-save]')].find(item => item.dataset.save === id);
      (replacement || document.querySelector('[data-view="saved"]')).focus({ preventScroll: true });
    }
  } else openDetails(ad);
});
get('search-form').addEventListener('submit', event => {
  event.preventDefault();
  updateMetaSearch();
  if (source === 'demo') render();
  else if (usesMetaApi()) searchMeta();
  else get('meta-search').click();
});
get('search-form').addEventListener('input', () => {
  updateMetaSearch();
  if (source === 'demo') render();
  else {
    if (searched || loading || errorMessage) clearMeta();
    render();
  }
});
get('sort').addEventListener('change', render);
window.addEventListener('storage', event => {
  if (event.key === storageKey || event.key === null) { saved = readSaved(); render(); }
});
countries();
updateMetaSearch();
render();
fetch('/api/config').then(response => response.json()).then(config => {
  metaEnabled = config.metaEnabled === true;
  if (source === 'meta') { countries(); updateMetaSearch(); render(); }
}).catch(() => {});
