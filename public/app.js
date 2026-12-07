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
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  edit: '<path d="m14 5 5 5M4 20l5-1 11-11a2 2 0 0 0-4-4L5 15l-1 5Z"/>',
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
let source = 'meta';
const sourceFilters = { meta: { country: 'VN' }, demo: {} };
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
function containsTerms(query, fields) {
  const searchable = normalize(fields.join(' '));
  return normalize(query.trim()).split(/\s+/).every(term => searchable.includes(term));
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
  return containsTerms(q, [ad.brand, ad.title, ad.description]) &&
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
  const inCollection = view === 'saved';
  const excerpt = (inCollection && ad.notes) || ad.description || (ad.source === 'demo' ? '' : 'Mở trên Meta để xem nội dung quảng cáo.');
  const tagList = inCollection ? tagsMarkup(ad.tags) : '';
  const preview = inCollection && !ad.image ? '' : '<div class="creative">' + image + media + '</div>';
  const label = inCollection && ad.source === 'demo' ? 'Dữ liệu mẫu' : labelStatus(ad.status);
  return '<article class="card">' +
    '<div class="card-head"><span class="avatar ' + escape(ad.color || '') + '">' + escape(handle) + '</span><div class="card-brand"><strong>' + escape(ad.brand) + '</strong><small>' + escape(platforms(ad) || (ad.source === 'demo' ? 'Quảng cáo mẫu' : 'Thư viện Meta')) + '</small></div>' +
    '<button type="button" class="icon-button ' + (marked ? 'saved' : '') + '" data-save="' + id + '" aria-label="' + (marked ? 'Bỏ lưu quảng cáo' : 'Lưu quảng cáo') + '" aria-pressed="' + marked + '">' + icon('bookmark') + '</button></div>' +
    preview + '<div class="card-body"><h3 class="card-title">' + escape(ad.title) + '</h3><p>' + escape(excerpt) + '</p>' + tagList + '</div>' +
    '<div class="card-footer"><span class="badge ' + (ad.status === 'ACTIVE' && label !== 'Dữ liệu mẫu' ? 'active' : '') + '">' + label + '</span>' +
    '<div class="card-actions">' + (inCollection && ad.source !== 'demo' ? '<a class="detail-button" href="' + adUrl(ad.id) + '" target="_blank" rel="noopener noreferrer">Mở Meta ' + icon('external') + '</a>' : '') +
    '<button type="button" class="detail-button" data-detail="' + id + '">Chi tiết ' + icon('arrow') + '</button></div></div></article>';
}
function tagsMarkup(tags = []) {
  return tags.length ? '<div class="tags">' + tags.map(tag => '<span class="tag">' + escape(tag) + '</span>').join('') + '</div>' : '';
}
function empty(title, copy, action = '', symbol = 'search') {
  return '<div class="empty"><span class="dialog-icon">' + icon(symbol) + '</span><h3>' + title + '</h3><p>' + copy + '</p>' + action + '</div>';
}
function metaAction() {
  return '<a class="button secondary" href="' + escape(searchUrl()) + '" target="_blank" rel="noopener noreferrer">' + icon('external') + ' Mở Thư viện Meta</a>';
}
function collectionResults() {
  const tagSelect = get('saved-tag');
  const selected = tagSelect.value;
  const labels = new Map();
  for (const ad of saved.values()) {
    for (const tag of ad.tags || []) labels.set(normalize(tag), tag);
  }
  tagSelect.replaceChildren(new Option('Tất cả nhãn', ''));
  for (const [value, label] of [...labels].sort((a, b) => a[1].localeCompare(b[1], 'vi'))) {
    tagSelect.add(new Option(label, value));
  }
  if (labels.has(selected)) tagSelect.value = selected;
  return [...saved.values()].filter(ad =>
    containsTerms(get('saved-query').value, [ad.id, ad.brand, ad.title, ad.notes, ...(ad.tags || [])]) &&
    (!tagSelect.value || (ad.tags || []).some(tag => normalize(tag) === tagSelect.value))
  );
}
function metaWorkflow() {
  const { country } = filters();
  const market = country ? 'tại ' + regions.of(country) : 'trên Meta';
  return '<div class="workflow"><div><span class="dialog-icon">' + icon('globe') + '</span>' +
    '<h3>Tra cứu quảng cáo ' + escape(market) + '</h3>' +
    '<p>Kết quả tìm kiếm mở trong Thư viện quảng cáo Meta.</p></div>' +
    '<ol><li>Nhập từ khóa và bấm <strong>Mở trên Meta</strong>.</li>' +
    '<li>Trong thẻ quảng cáo, sao chép liên kết hoặc <strong>ID thư viện</strong>.</li>' +
    '<li>Quay lại Adscope để lưu quảng cáo, gắn nhãn và ghi chú.</li></ol>' +
    '<div class="dialog-actions">' + metaAction() + '<button type="button" class="button secondary" data-add>' + icon('plus') + ' Thêm liên kết</button></div></div>';
}
function render() {
  const exploring = view === 'explore';
  const demo = source === 'demo';
  const opensMeta = exploring && !demo && !usesMetaApi();
  get('search-label').textContent = opensMeta ? 'Mở trên Meta' : 'Tìm kiếm';
  get('search-panel').hidden = !exploring;
  get('source-strip').hidden = !exploring;
  get('collection-panel').hidden = exploring;
  get('sort-control').hidden = opensMeta;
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
  get('results-heading').textContent = exploring ? (demo ? 'Quảng cáo mẫu' : opensMeta ? 'Cách lưu quảng cáo' : 'Quảng cáo từ Meta') : 'Bộ sưu tập';
  get('results-note').textContent = exploring
    ? demo ? 'Dữ liệu minh họa để trải nghiệm tìm kiếm và lưu quảng cáo.'
      : opensMeta ? '' : 'Kết quả từ Meta Ad Library API cho quốc gia EU đã chọn.'
    : storageAvailable ? 'Bộ sưu tập được lưu trong trình duyệt này.' : 'Trình duyệt không lưu được thay đổi. Hãy xuất CSV để giữ dữ liệu phiên này.';
  const ads = !exploring ? collectionResults() : demo ? samples.filter(filtersMatch) : [...metaAds];
  const sort = get('sort').value;
  const sortDate = ad => exploring ? ad.date : ad.savedAt || ad.date;
  ads.sort((a, b) => sort === 'brand' ? a.brand.localeCompare(b.brand, 'vi') :
    (sort === 'old' ? 1 : -1) * sortDate(a).localeCompare(sortDate(b)));
  get('result-count').hidden = opensMeta;
  get('result-count').textContent = ads.length + ' quảng cáo';
  get('export-csv').disabled = !saved.size;
  get('load-more').hidden = !exploring || demo || !nextCursor;
  get('load-more').disabled = loading;
  if (ads.length) {
    get('ad-grid').innerHTML = ads.map(card).join('') + (exploring && !demo && errorMessage ? empty('Chưa tải thêm được quảng cáo', escape(errorMessage), metaAction()) : '');
    return;
  }
  if (!exploring) {
    get('ad-grid').innerHTML = saved.size
      ? empty('Không có quảng cáo phù hợp', 'Thử từ khóa khác hoặc chọn lại nhãn.')
      : empty('Chưa có quảng cáo đã lưu', 'Thêm liên kết hoặc ID thư viện từ thẻ quảng cáo trên Meta.', '<button type="button" class="button primary" data-add>' + icon('plus') + ' Thêm liên kết</button>', 'bookmark');
    return;
  }
  if (demo) get('ad-grid').innerHTML = empty('Không tìm thấy quảng cáo mẫu', 'Thử từ khóa khác hoặc đặt lại bộ lọc.', '<button type="button" class="button secondary" data-reset>Đặt lại bộ lọc</button>');
  else if (opensMeta) get('ad-grid').innerHTML = metaWorkflow();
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
  get('country').value = source === 'meta' ? 'VN' : '';
  clearMeta();
  updateMetaSearch();
  render();
}
function saveCollection() {
  try { localStorage.setItem(storageKey, JSON.stringify([...saved])); }
  catch { storageAvailable = false; }
}
function exportCollection() {
  const rows = [['ID thư viện', 'Nguồn', 'Thương hiệu', 'Tiêu đề', 'Nhãn', 'Ghi chú', 'Liên kết', 'Ngày lưu']];
  for (const ad of saved.values()) {
    const real = ad.source !== 'demo';
    rows.push([real ? ad.id : '', real ? 'Meta' : 'Dữ liệu mẫu', ad.brand, ad.title,
      (ad.tags || []).join(', '), ad.notes || '', real ? adUrl(ad.id) : '', ad.savedAt || '']);
  }
  const csv = rows.map(row => row.map(cell => {
    const text = /^[\s]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(cell) ? "'" + cell : cell;
    return '"' + text.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'adscope-bo-suu-tap.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
  else saved.set(id, { ...ad, savedAt: new Date().toISOString() });
  saveCollection();
  render();
  notify(removing ? 'Đã bỏ lưu quảng cáo.' : storageAvailable ? 'Đã lưu vào bộ sưu tập.' : 'Đã lưu cho phiên hiện tại.');
}
function openDetails(ad) {
  ad = saved.get(key(ad)) || ad;
  const real = ad.source !== 'demo';
  get('details-content').innerHTML = '<div class="dialog-content"><button class="close icon-button" type="button" data-close aria-label="Đóng">' + icon('close') + '</button>' +
    '<span class="dialog-icon">' + icon('media') + '</span><h2 id="details-title">' + escape(ad.title) + '</h2><p>' + escape(ad.description || (real ? 'Xem nội dung gốc trong Thư viện quảng cáo Meta.' : 'Quảng cáo minh họa.')) + '</p>' +
    (ad.image ? '<img src="/images/' + escape(ad.image) + '.webp" alt="Ảnh minh họa quảng cáo">' : '') +
    '<dl><dt>Thương hiệu</dt><dd>' + escape(ad.brand) + '</dd><dt>Nguồn</dt><dd>' + (real ? 'Thư viện Meta' : 'Dữ liệu minh họa') + '</dd>' +
    (ad.date ? '<dt>Bắt đầu chạy</dt><dd>' + escape(dateLabel(ad.date)) + '</dd>' : '') +
    (ad.country ? '<dt>Quốc gia</dt><dd>' + escape(regions.of(ad.country)) + '</dd>' : '') +
    '<dt>Trạng thái</dt><dd>' + labelStatus(ad.status) + '</dd>' +
    (real ? '<dt>ID thư viện</dt><dd>' + escape(ad.id) + '</dd>' : '') +
    '</dl>' + tagsMarkup(ad.tags) + (ad.notes ? '<p class="saved-notes">' + escape(ad.notes) + '</p>' : '') +
    '<div class="dialog-actions"><button class="button secondary" type="button" data-save="' + escape(key(ad)) + '">' + icon('bookmark') + (saved.has(key(ad)) ? ' Bỏ lưu' : ' Lưu quảng cáo') + '</button>' +
    (saved.has(key(ad)) ? '<button type="button" class="button secondary" data-edit="' + escape(key(ad)) + '">' + icon('edit') + ' Chỉnh sửa</button>' : '') +
    (real ? '<a class="button primary" href="' + adUrl(ad.id) + '" target="_blank" rel="noopener noreferrer">' + icon('external') + ' Xem trên Meta</a>' : '') + '</div></div>';
  if (!get('details').open) get('details').showModal();
}
let editing = null;
function openImport(ad = null) {
  editing = ad ? key(ad) : null;
  get('import-form').reset();
  get('import-title').textContent = ad ? 'Chỉnh sửa quảng cáo đã lưu' : 'Lưu quảng cáo Meta';
  get('import-copy').hidden = Boolean(ad);
  get('ad-url-label').hidden = Boolean(ad);
  get('ad-url').required = !ad;
  get('ad-brand').value = ad?.brand || '';
  get('ad-title').value = ad?.title || '';
  get('ad-tags').value = ad?.tags?.join(', ') || '';
  get('ad-notes').value = ad?.notes || '';
  get('import-error').hidden = true;
  get('import-dialog').showModal();
}
function parseAdId(value) {
  const text = value.trim();
  if (/^\d{1,32}$/.test(text)) return text;
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : 'https://' + text);
    if (url.protocol !== 'https:' || !['www.facebook.com','facebook.com','m.facebook.com'].includes(url.hostname) ||
        url.username || url.password || url.port || !/^\/ads\/library\/?$/.test(url.pathname)) return null;
    const id = url.searchParams.get('id');
    return /^\d{1,32}$/.test(id || '') ? id : null;
  } catch { return null; }
}
get('import-form').addEventListener('submit', event => {
  event.preventDefault();
  const existing = editing ? saved.get(editing) : null;
  const id = existing?.id || parseAdId(get('ad-url').value);
  if (!id) {
    get('import-error').textContent = editing ? 'Quảng cáo này đã bị bỏ lưu. Hãy đóng hộp thoại và thử lại.'
      : 'Nhập ID thư viện gồm các chữ số hoặc dùng liên kết facebook.com/ads/library/?id=…';
    get('import-error').hidden = false;
    return;
  }
  const previous = existing || saved.get('meta:' + id);
  const tags = get('ad-tags').value.split(',').map(tag => tag.trim()).filter(Boolean);
  const uniqueTags = [...new Map(tags.map(tag => [normalize(tag), tag])).values()].slice(0, 10);
  const brand = get('ad-brand').value.trim();
  const title = get('ad-title').value.trim();
  const notes = get('ad-notes').value.trim();
  const ad = previous || { id, source: 'link', description: '', date: '', platforms: [] };
  saved.set(key(ad), {
    ...ad,
    brand: brand || ad.brand || 'Trang Meta',
    title: title || ad.title || 'Quảng cáo #' + id,
    tags: uniqueTags.length || editing ? uniqueTags : ad.tags || [],
    notes: notes || (editing ? '' : ad.notes || ''),
    savedAt: ad.savedAt || new Date().toISOString(),
  });
  saveCollection();
  get('import-dialog').close();
  view = 'saved';
  get('saved-query').value = '';
  get('saved-tag').value = '';
  render();
  notify(storageAvailable ? 'Đã lưu quảng cáo.' : 'Đã lưu quảng cáo cho phiên hiện tại.');
});
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-close')) { button.closest('dialog').close(); return; }
  if (button.dataset.view) { view = button.dataset.view; render(); return; }
  if (button.dataset.source) {
    if (source !== button.dataset.source) {
      sourceFilters[source] = filters();
      source = button.dataset.source;
      const current = sourceFilters[source];
      get('query').value = current.q || '';
      get('country').value = current.country || '';
      get('platform').value = current.platform || '';
      get('media').value = current.media || 'ALL';
      get('status').value = current.status || 'ALL';
      clearMeta();
      updateMetaSearch();
      render();
    }
    return;
  }
  if (button.id === 'open-import' || button.hasAttribute('data-add')) { openImport(); return; }
  if (button.id === 'export-csv') { exportCollection(); return; }
  if (button.dataset.edit) {
    const ad = saved.get(button.dataset.edit);
    if (ad) {
      get('details').close();
      openImport(ad);
    }
    return;
  }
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
get('saved-query').addEventListener('input', render);
get('saved-tag').addEventListener('change', render);
window.addEventListener('storage', event => {
  if (event.key === storageKey || event.key === null) { saved = readSaved(); render(); }
});
countries();
get('country').value = sourceFilters.meta.country;
updateMetaSearch();
render();
fetch('/api/config').then(response => response.json()).then(config => {
  metaEnabled = config.metaEnabled === true;
  if (source === 'meta') render();
}).catch(() => {});
