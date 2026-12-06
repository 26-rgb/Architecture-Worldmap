/* ATLAS 詳細地図レイヤー
 * 拡大すると、OpenFreeMap（OpenStreetMapデータ）のベクタータイルを canvas の下地に重ねて、
 * 川・道路・鉄道・公園・建物の輪郭・地名を表示します。
 * 位置合わせ: 既存の投影は Web メルカトルなので、MapLibre の zoom = log2(mapBase()*scale/512)、
 *            center = 画面中心の経緯度 とするだけで canvas と完全に一致します。
 * 読み込みに失敗した場合は何も起きず、従来の地図のまま動作します。 */
(function () {
  const MAPLIBRE_JS = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js';
  const MAPLIBRE_CSS = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css';
  const STYLE_URL = window.ATLAS_DETAIL_STYLE || 'https://tiles.openfreemap.org/styles/positron';
  const Z_SHOW = 4.2, Z_FULL = 5.6;       // この範囲でフェードイン
  const Z_LOAD = 3.4;                      // この拡大率に近づいたら先読み開始

  const D = (window.DETAIL = { ok: false, live: false, map: null, state: 'idle', zoomOf });
  const box = document.getElementById('detail-map');
  const attr = document.getElementById('attribution');
  if (!box) return;

  attr.innerHTML = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> ' +
    '<a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> ' +
    'Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';

  const PAL = {
    dark:  { land: '#182a45', water: '#0b1830', park: '#183649', wood: '#163244', road: '#3a5780', roadMajor: '#5a7ca8',
             casing: '#10203a', rail: '#41597d', building: '#2c4770', buildingLine: '#5d82b3', border: '#5f7fae',
             text: '#c9d8ee', halo: '#0f1d33', waterText: '#6f94c4' },
    light: { land: '#e3ebf5', water: '#aac4e8', park: '#d3e6dd', wood: '#c8dfd3', road: '#ffffff', roadMajor: '#fdfdfd',
             casing: '#b9c8dc', rail: '#9db0c9', building: '#c3d1e4', buildingLine: '#8fa5c4', border: '#7f95b8',
             text: '#26364f', halo: '#f2f6fb', waterText: '#4f78ad' },
  };

  function zoomOf() { return Math.log2(mapBase() * st.scale / 512); }

  // レイヤーIDの名前から役割を推定して色を決める（スタイル側のIDが多少違っても動くように）
  function paintFor(l, p) {
    const id = l.id, t = l.type, o = {};
    const sl = l['source-layer'] || '';
    if (t === 'background') o['background-color'] = p.land;
    else if (t === 'fill') {
      if (/building/.test(id) || sl === 'building') { o['fill-color'] = p.building; o['fill-outline-color'] = p.buildingLine; o['fill-opacity'] = 1; }
      else if (/water/.test(id) || sl === 'water') o['fill-color'] = p.water;
      else if (/wood|forest/.test(id)) o['fill-color'] = p.wood;
      else if (/park|grass|green|landcover|pitch|cemetery|garden/.test(id) || sl === 'park') o['fill-color'] = p.park;
      else if (/aeroway|airport|runway/.test(id)) o['fill-color'] = p.road;
      else if (/ice|glacier/.test(id)) o['fill-color'] = p.land;
      else o['fill-color'] = p.land;
    } else if (t === 'line') {
      if (/boundary|admin/.test(id) || sl === 'boundary') o['line-color'] = p.border;
      else if (/waterway|river|stream|canal/.test(id) || sl === 'waterway') o['line-color'] = p.water === '#0b1830' ? '#24467a' : '#7ea6d8';
      else if (/rail|transit|ferry/.test(id)) o['line-color'] = p.rail;
      else if (/casing/.test(id)) o['line-color'] = p.casing;
      else if (/motorway|trunk|primary|major/.test(id)) o['line-color'] = p.roadMajor;
      else if (/building/.test(id)) o['line-color'] = p.buildingLine;
      else o['line-color'] = p.road;
    } else if (t === 'symbol') {
      o['text-color'] = /water|ocean|sea|lake|river/.test(id) ? p.waterText : p.text;
      o['text-halo-color'] = p.halo;
      o['text-halo-width'] = 1.3;
    }
    return o;
  }

  function prepareStyle(style, p) {
    // 道路標識（白い四角のアイコン）などアイコン付きの記号レイヤーは使わない
    style.layers = style.layers.filter(l => !/shield|^poi|housenumber/.test(l.id) && l['source-layer'] !== 'poi' && l['source-layer'] !== 'housenumber');
    for (const l of style.layers) {
      Object.assign(l.paint = l.paint || {}, paintFor(l, p));
      if (l.type === 'symbol' && l.layout) {
        // 文字の背景に出る四角（アイコン／標識画像）を描かない
        delete l.layout['icon-image']; delete l.layout['icon-text-fit']; delete l.layout['icon-text-fit-padding'];
      }
      if (l.type === 'symbol' && l.layout && l.layout['text-field']) {
        // 日本語名を優先、なければ現地名
        l.layout['text-field'] = ['coalesce', ['get', 'name:ja'], ['get', 'name:nonlatin'], ['get', 'name']];
      }
      if (l.type === 'fill' && /building/.test(l.id)) { delete l.minzoom; l.minzoom = 12.5; }
    }
    return style;
  }

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('script ' + src));
      document.head.appendChild(s);
    });
  }

  let curTheme = null;
  function applyTheme() {
    const m = D.map; if (!m) return;
    const th = st.theme === 'dark' ? 'dark' : 'light';
    if (th === curTheme) return;
    curTheme = th;
    const p = PAL[th];
    for (const l of m.getStyle().layers) {
      const o = paintFor(l, p);
      for (const k in o) { try { m.setPaintProperty(l.id, k, o[k]); } catch (e) {} }
    }
  }

  async function start() {
    if (D.state !== 'idle') return;
    D.state = 'loading';
    try {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = MAPLIBRE_CSS; document.head.appendChild(css);
      const [style] = await Promise.all([
        fetch(STYLE_URL).then(r => { if (!r.ok) throw new Error('style ' + r.status); return r.json(); }),
        window.maplibregl ? 0 : loadScript(MAPLIBRE_JS),
      ]);
      curTheme = st.theme === 'dark' ? 'dark' : 'light';
      prepareStyle(style, PAL[curTheme]);
      const z = zoomOf(), [lng, lat] = unproject(canvas.width / 2, canvas.height / 2);
      const m = new maplibregl.Map({
        container: box, style, center: [lng, lat], zoom: Math.max(0, z),
        interactive: false, attributionControl: false, fadeDuration: 0, maxZoom: 24,
        localIdeographFontFamily: "'Hiragino Sans','Hiragino Kaku Gothic ProN','Yu Gothic','Meiryo','Noto Sans CJK JP','Noto Sans JP',sans-serif",
        renderWorldCopies: true, pitchWithRotate: false, dragRotate: false,
      });
      D.map = m;
      await new Promise((res, rej) => { m.once('load', res); m.once('error', e => { if (!m.loaded()) rej(e.error || e); }); });
      D.ok = true; D.live = true; D.state = 'ready';
      m.on('error', () => {});         // タイルの一時的な失敗は無視（再試行はMapLibreが行う）
      sync(true);
    } catch (e) {
      D.state = 'failed'; D.ok = false; D.live = false;
      box.style.display = 'none'; attr.style.display = 'none';
      console.warn('[ATLAS] 詳細地図を読み込めませんでした。従来の地図で表示します:', e && e.message || e);
    }
  }

  function sync(force) {
    const z = zoomOf();
    if (D.state === 'idle' && z >= Z_LOAD) start();
    if (!D.live) return;
    const a = Math.max(0, Math.min(1, (z - Z_SHOW) / (Z_FULL - Z_SHOW)));
    box.style.opacity = a;
    const vis = a > 0;
    box.style.visibility = vis ? 'visible' : 'hidden';
    attr.style.display = vis ? 'block' : 'none';
    if (!vis) return;
    applyTheme();
    const [lng, lat] = unproject(canvas.width / 2, canvas.height / 2);
    D.map.jumpTo({ center: [lng, lat], zoom: z });
  }

  const prev = hooks.viewChanged;
  hooks.viewChanged = function () { prev.apply(this, arguments); sync(); };
  window.addEventListener('resize', () => { if (D.map) { D.map.resize(); sync(); } });
  // テーマ切替は st.theme を見て sync で反映される。念のためボタンでも再描画
  for (const id of ['btn-theme-dark', 'btn-theme-light']) {
    const el = document.getElementById(id); if (el) el.addEventListener('click', () => setTimeout(() => { sync(); }, 0));
  }
  // 低倍率のまま URL 復元などで高倍率から始まる場合・アイドル時の先読み
  setTimeout(() => sync(), 0);
})();
