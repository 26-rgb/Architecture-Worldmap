// ═══════════════════════════════════════════════════════
//  ATLAS — UI層: 検索 / 絞り込み / 一覧 / URL共有
//  map.js（地図の描画）の後に読み込む。map.js の hooks に接続する。
// ═══════════════════════════════════════════════════════
'use strict';
(() => {
const $ = id => document.getElementById(id);
const isMobile = () => window.innerWidth <= 700;

// ───────────────────────────────────────────────────────
// 1. 設定テーブル（ここを編集すると検索・絞り込みの挙動を調整できます）
// ───────────────────────────────────────────────────────

// 設計者の別名（表記ゆれ・英語名・日本語名をまとめる）。
// terms のどれかが「設計者」欄に含まれれば同じ人として扱い、検索や絞り込みで一括表示します。
// 英字の語は単語境界で判定（"oma" が "Roma" に当たらない）。
const DESIGNER_ALIASES = [
  // [id, 表示名, 一致させる語...]  語は「設計者」欄に含まれていれば一致（英字の語は単語単位）
  ['koolhaas','レム・コールハース／OMA','レム・コールハース','コールハース','rem koolhaas','koolhaas','oma'],
  ['tange','丹下健三','丹下健三','丹下都市建築設計','kenzo tange','tange'],
  ['kurokawa','黒川紀章','黒川紀章','kisho kurokawa','kurokawa'],
  ['corbusier','ル・コルビュジエ','ル・コルビュジエ','コルビュジエ','le corbusier','corbusier'],
  ['yamamoto','山本理顕','山本理顕','riken yamamoto'],
  ['ando','安藤忠雄','安藤忠雄','tadao ando','ando'],
  ['kuma','隈研吾','隈研吾','kengo kuma','kuma'],
  ['ito','伊東豊雄','伊東豊雄','toyo ito'],
  ['sanaa','妹島和世・西沢立衛／SANAA','妹島和世','西沢立衛','sanaa','sejima','nishizawa'],
  ['maki','槇文彦','槇文彦','fumihiko maki'],
  ['isozaki','磯崎新','磯崎新','arata isozaki','isozaki'],
  ['ban','坂茂','坂茂','shigeru ban'],
  ['fujimoto','藤本壮介','藤本壮介','sou fujimoto','fujimoto'],
  ['taniguchi','谷口吉生','谷口吉生','yoshio taniguchi','taniguchi'],
  ['kikutake','菊竹清訓','菊竹清訓','kiyonori kikutake'],
  ['yoshimura','吉村順三','吉村順三','junzo yoshimura'],
  ['fujimori','藤森照信','藤森照信','terunobu fujimori'],
  ['horiguchi','堀口捨己','堀口捨己','sutemi horiguchi'],
  ['hara','原広司','原広司','hiroshi hara'],
  ['raymond','アントニン・レーモンド','レーモンド','antonin raymond'],
  ['nikken','日建設計','日建設計','nikken sekkei'],
  ['mitsubishi','三菱地所設計','三菱地所設計'],
  ['zozosekkei','象設計集団','象設計集団'],
  ['hadid','ザハ・ハディド','ザハ・ハディド','zaha hadid','hadid'],
  ['gehry','フランク・ゲーリー','フランク・ゲーリー','ゲーリー','frank gehry','gehry'],
  ['wright','フランク・ロイド・ライト','フランク・ロイド・ライト','ロイド・ライト','frank lloyd wright'],
  ['mies','ミース・ファン・デル・ローエ','ミース・ファン・デル・ローエ','ミース','mies van der rohe','mies'],
  ['gaudi','アントニ・ガウディ','アントニ・ガウディ','ガウディ','antoni gaudi','gaudi'],
  ['foster','ノーマン・フォスター／Foster + Partners','ノーマン・フォスター','フォスター','foster'],
  ['piano','レンゾ・ピアノ','レンゾ・ピアノ','renzo piano'],
  ['rogers','リチャード・ロジャース','リチャード・ロジャース','richard rogers','rogers stirk harbour'],
  ['herzog','ヘルツォーク＆ド・ムーロン','ヘルツォーク','ド・ムーロン','herzog','de meuron'],
  ['calatrava','サンティアゴ・カラトラバ','カラトラバ','calatrava'],
  ['chipper','デイヴィッド・チッパーフィールド','チッパーフィールド','chipperfield'],
  ['nouvel','ジャン・ヌーヴェル','ジャン・ヌーヴェル','ヌーヴェル','jean nouvel'],
  ['som','SOM（スキッドモア・オーウィングズ＆メリル）','som','skidmore','スキッドモア'],
  ['lacaton','ラカトン＆ヴァッサル','ラカトン','ヴァッサル','lacaton','vassal'],
  ['mvrdv','MVRDV','mvrdv'],
  ['grafton','Grafton Architects','grafton'],
  ['niemeyer','オスカー・ニーマイヤー','ニーマイヤー','ニーマイアー','oscar niemeyer','niemeyer'],
  ['pei','イオ・ミン・ペイ','イオ・ミン・ペイ','ieoh ming pei','i. m. pei','i.m. pei','pei'],
  ['johnson','フィリップ・ジョンソン','フィリップ・ジョンソン','philip johnson'],
  ['big','BIG（ビャルケ・インゲルス）','big','bjarke ingels','ビャルケ'],
  ['aalto','アルヴァ・アアルト','アルヴァ・アアルト','アアルト','alvar aalto','aalto'],
  ['libeskind','ダニエル・リベスキンド','リベスキンド','libeskind'],
  ['kahn','ルイス・カーン','ルイス・カーン','louis kahn','louis i. kahn'],
  ['liu','劉家琨','劉家琨','liu jiakun'],
  ['gropius','ヴァルター・グロピウス','グロピウス','gropius'],
  ['scarpa','カルロ・スカルパ','スカルパ','scarpa'],
  ['doshi','バルクリシュナ・ドーシ','ドーシ','doshi'],
  ['erskine','ラルフ・アースキン','アースキン','erskine'],
  ['utzon','ヨーン・ウツソン','ウツソン','ウッツォン','utzon'],
  ['loos','アドルフ・ロース','アドルフ・ロース','adolf loos'],
  ['wangshu','王澍','王澍','wang shu'],
  ['barragan','ルイス・バラガン','バラガン','barragan'],
  ['aravena','アレハンドロ・アラベナ／ELEMENTAL','アラベナ','aravena','elemental'],
  ['murcutt','グレン・マーカット','マーカット','murcutt'],
  ['radic','スミルハン・ラディッチ','ラディッチ','radic'],
  ['stirling','ジェームズ・スターリング','スターリング','james stirling'],
  ['kere','ディエベド・フランシス・ケレ','ディエベド','diebedo','kere'],
  ['mendes','パウロ・メンデス・ダ・ロシャ','メンデス・ダ・ロシャ','mendes da rocha'],
  ['rossi','アルド・ロッシ','アルド・ロッシ','aldo rossi'],
  ['bardi','リナ・ボ・バルディ','ボ・バルディ','bo bardi'],
  ['kpf','KPF（コーン・ペダーセン・フォックス）','kohn pedersen fox','kpf','コーン・ペダーセン・フォックス'],
  ['ricciotti','ルディ・リッチョッティ','rudy ricciotti','リッチョッティ'],
  ['safdie','モシェ・サフディ','safdie','サフディ'],
  ['heatherwick','Heatherwick Studio','heatherwick','ヘザウィック'],
  ['snohetta','Snøhetta','snøhetta','snohetta','スノヘッタ'],
  ['mecanoo','Mecanoo','mecanoo'],
  ['mad','MAD Architects','mad architects','ma yansong','マ・ヤンソン'],
  ['dsr','Diller Scofidio + Renfro','ds+r','diller scofidio'],
  ['holl','スティーブン・ホール','steven holl','スティーブン・ホール'],
  ['horta','ヴィクトール・オルタ','victor horta','オルタ'],
  ['taut','ブルーノ・タウト','ブルーノ・タウト','bruno taut'],
  ['behrens','ペーター・ベーレンス','ベーレンス','behrens'],
  ['schinkel','カール・フリードリヒ・シンケル','シンケル','schinkel'],
  ['terragni','ジュゼッペ・テラーニ','テラーニ','terragni'],
  ['melnikov','コンスタンチン・メルニコフ','メルニコフ','melnikov'],
  ['juvarra','フィリッポ・ユヴァッラ','ユヴァッラ','juvarra'],
  ['perrault','ドミニク・ペロー','ドミニク・ペロー','dominique perrault'],
].map(([id, label, ...terms]) => ({ id, label, terms }));

const ERAS = [
  { key:'e0', label:'〜1499年（古代・中世）', test: y => y < 1500 },
  { key:'e1', label:'1500〜1799年',           test: y => y < 1800 },
  { key:'e2', label:'1800〜1899年',           test: y => y < 1900 },
  { key:'e3', label:'1900〜1949年',           test: y => y < 1950 },
  { key:'e4', label:'1950〜1999年',           test: y => y < 2000 },
  { key:'e5', label:'2000年〜',               test: () => true },
  { key:'e6', label:'年代不明' },
];
const REGIONS = [
  { key:'asia',     label:'アジア' },
  { key:'europe',   label:'ヨーロッパ' },
  { key:'namerica', label:'北アメリカ' },
  { key:'samerica', label:'南アメリカ' },
  { key:'africa',   label:'アフリカ' },
  { key:'oceania',  label:'オセアニア' },
  { key:'other',    label:'その他・不明' },
];
const REGION_KEY = { 'アジア':'asia','ヨーロッパ':'europe','北アメリカ':'namerica','南アメリカ':'samerica','アフリカ':'africa','オセアニア':'oceania' };

// map.js の COUNTRY_INFO に無い国（ISO数値コード → [日本語名, 大陸]）
const EXTRA_COUNTRIES = {
  242:['フィジー','オセアニア'],834:['タンザニア','アフリカ'],732:['西サハラ','アフリカ'],148:['チャド','アフリカ'],
  332:['ハイチ','北アメリカ'],44:['バハマ','北アメリカ'],238:['フォークランド諸島','南アメリカ'],304:['グリーンランド','北アメリカ'],
  626:['東ティモール','アジア'],426:['レソト','アフリカ'],222:['エルサルバドル','北アメリカ'],84:['ベリーズ','北アメリカ'],
  328:['ガイアナ','南アメリカ'],740:['スリナム','南アメリカ'],72:['ボツワナ','アフリカ'],204:['ベナン','アフリカ'],
  768:['トーゴ','アフリカ'],384:['コートジボワール','アフリカ'],624:['ギニアビサウ','アフリカ'],694:['シエラレオネ','アフリカ'],
  854:['ブルキナファソ','アフリカ'],140:['中央アフリカ','アフリカ'],178:['コンゴ共和国','アフリカ'],226:['赤道ギニア','アフリカ'],
  454:['マラウイ','アフリカ'],748:['エスワティニ','アフリカ'],108:['ブルンジ','アフリカ'],275:['パレスチナ','アジア'],
  270:['ガンビア','アフリカ'],634:['カタール','アジア'],414:['クウェート','アジア'],512:['オマーン','アジア'],
  548:['バヌアツ','オセアニア'],762:['タジキスタン','アジア'],417:['キルギス','アジア'],795:['トルクメニスタン','アジア'],
  51:['アルメニア','アジア'],112:['ベラルーシ','ヨーロッパ'],498:['モルドバ','ヨーロッパ'],428:['ラトビア','ヨーロッパ'],
  233:['エストニア','ヨーロッパ'],442:['ルクセンブルク','ヨーロッパ'],540:['ニューカレドニア','オセアニア'],
  90:['ソロモン諸島','オセアニア'],158:['台湾','アジア'],352:['アイスランド','ヨーロッパ'],31:['アゼルバイジャン','アジア'],
  268:['ジョージア','アジア'],458:['マレーシア','アジア'],96:['ブルネイ','アジア'],705:['スロベニア','ヨーロッパ'],
  703:['スロバキア','ヨーロッパ'],232:['エリトリア','アフリカ'],600:['パラグアイ','南アメリカ'],10:['南極','その他'],
  196:['キプロス','ヨーロッパ'],262:['ジブチ','アフリカ'],646:['ルワンダ','アフリカ'],70:['ボスニア・ヘルツェゴビナ','ヨーロッパ'],
  807:['北マケドニア','ヨーロッパ'],688:['セルビア','ヨーロッパ'],499:['モンテネグロ','ヨーロッパ'],
  780:['トリニダード・トバゴ','北アメリカ'],728:['南スーダン','アフリカ'],702:['シンガポール','アジア'],
  260:['仏領南方・南極地域','その他'],
};
// 国名として扱う追加名（地図データに無い小国など）と、表記ゆれ → 正式名
const EXTRA_NAMES = { 'コソボ':'ヨーロッパ','モナコ':'ヨーロッパ','バチカン':'ヨーロッパ','リヒテンシュタイン':'ヨーロッパ','マルタ':'ヨーロッパ','ブータン':'アジア','モルディブ':'アジア','バーレーン':'アジア','モーリシャス':'アフリカ' };
const COUNTRY_ALIAS = { 'アメリカ':'アメリカ合衆国','米国':'アメリカ合衆国','USA':'アメリカ合衆国','英国':'イギリス','イングランド':'イギリス','スコットランド':'イギリス','ウェールズ':'イギリス','北アイルランド':'イギリス','チェコ共和国':'チェコ','中華人民共和国':'中国','大韓民国':'韓国','UAE':'アラブ首長国連邦','ドバイ':'アラブ首長国連邦','トルコ共和国':'トルコ','コンゴ':'コンゴ民主共和国','ミャンマー（ビルマ）':'ミャンマー','マカオ':'中国','香港':'中国' };
// 「座標の国」と「場所欄の国」が違っていても矛盾とは見なさない組み合わせ
const SAME_GROUPS = [['中国','台湾'],['イスラエル','パレスチナ'],['キプロス','トルコ'],['セルビア','コソボ'],['デンマーク','グリーンランド'],['モロッコ','西サハラ'],['イギリス','アイルランド']];

// ───────────────────────────────────────────────────────
// 2. 文字の正規化
// ───────────────────────────────────────────────────────
// 全角/半角・大小・かな(カタカナ→ひらがな)・長音・記号・アクセントの違いを吸収
function norm(s) {
  return String(s == null ? '' : s).normalize('NFKC').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC')
    .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[ー\s　・･·.,、。'’"“”()（）［］\[\]【】／/\\&＆+＋:：;；\-‐–—_~〜!?！？]+/g, '');
}
const lowerNFKC = s => String(s == null ? '' : s).normalize('NFKC').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hasEnglish = t => /^[a-z0-9 .&+'\-]+$/.test(t);

// 別名の判定器を前計算
const ALIAS = DESIGNER_ALIASES.map(g => ({
  ...g,
  matchers: g.terms.map(t => {
    const lt = lowerNFKC(t);
    if (hasEnglish(lt)) { const re = new RegExp('(^|[^a-z0-9])' + escRe(lt).replace(/ /g, '[ .\\-]*') + '([^a-z0-9]|$)'); return txt => re.test(txt.lower); }
    const nt = norm(t); return txt => txt.norm.includes(nt);
  }),
  nTerms: g.terms.map(norm).concat([norm(g.label)]),
}));
const ALIAS_BY_ID = Object.fromEntries(ALIAS.map(g => [g.id, g]));

// ───────────────────────────────────────────────────────
// 3. データの付加情報（国・地域・年代・検索用文字列）
// ───────────────────────────────────────────────────────
let countryInfoByName = null;
function buildCountryTables() {
  countryInfoByName = new Map();
  const add = (name, cont) => { if (name && !countryInfoByName.has(name)) countryInfoByName.set(name, cont || 'その他'); };
  for (const [id, c] of Object.entries(COUNTRY_INFO)) add(c.name, c.continent);
  for (const [id, c] of Object.entries(EXTRA_COUNTRIES)) add(c[0], c[1]);
  for (const [n, c] of Object.entries(EXTRA_NAMES)) add(n, c);
}
function idToCountry(id) {
  const c = COUNTRY_INFO[id]; if (c) return { name: c.name, cont: c.continent };
  const e = EXTRA_COUNTRIES[id]; if (e) return { name: e[0], cont: e[1] };
  return null;
}

// 経緯度 → 国ID（ポリゴン内判定。海上・小島は最寄りの国。遠すぎる場合は null）
let geoIndex = null, geoByName = null;
// 日付変更線をまたぐリング(フィジー・ロシア東端など)は、経度を連続になるよう補正してから判定する
function unwrapRing(r) {
  const out = []; let prev = r[0][0];
  for (const [x0, y] of r) { let x = x0; while (x - prev > 180) x -= 360; while (x - prev < -180) x += 360; prev = x; out.push([x, y]); }
  return out;
}
function buildGeoIndex() {
  geoIndex = []; geoByName = new Map();
  for (const f of st.geoFeatures) {
    if (!f.geometry) continue;
    const info = idToCountry(f.id);
    if (info) { if (!geoByName.has(info.name)) geoByName.set(info.name, []); geoByName.get(info.name).push(f.id); }
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const p of polys) {
      const rings = p.map(unwrapRing);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const [x, y] of rings[0]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      geoIndex.push({ id: f.id, p: rings, x0, x1, y0, y1 });
    }
  }
}
function inRing(x, y, r) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const xi = r[i][0], yi = r[i][1], xj = r[j][0], yj = r[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
  }
  return c;
}
function countryAt(lng, lat) {
  for (const g of geoIndex) {
    if (lat < g.y0 || lat > g.y1) continue;
    for (const sh of [0, 360, -360]) {
      const x = lng + sh;
      if (x < g.x0 || x > g.x1) continue;
      if (!inRing(x, lat, g.p[0])) continue;
      let hole = false;
      for (let k = 1; k < g.p.length; k++) if (inRing(x, lat, g.p[k])) { hole = true; break; }
      if (!hole) return { id: g.id, inside: true };
    }
  }
  let best = null, bd = 1e9;
  const k = Math.cos(lat * Math.PI / 180);
  for (const g of geoIndex) {
    for (const sh of [0, 360, -360]) {
      const x = lng + sh;
      if (x < g.x0 - 3 || x > g.x1 + 3 || lat < g.y0 - 3 || lat > g.y1 + 3) continue;
      for (const [vx, vy] of g.p[0]) { const d = Math.hypot((vx - x) * k, vy - lat) * 111; if (d < bd) { bd = d; best = g.id; } }
    }
  }
  return best !== null && bd < 200 ? { id: best, inside: false } : null;
}
// 点から、ある国(名前)の領土までの最短距離(km)。国が地図に無ければ null
function distanceToCountryKm(lng, lat, name) {
  const ids = geoByName && geoByName.get(name);
  if (!ids) return null;
  const k = Math.cos(lat * Math.PI / 180);
  let best = 1e9;
  for (const g of geoIndex) {
    if (!ids.includes(g.id)) continue;
    for (const sh of [0, 360, -360]) {
      const px = lng + sh;
      const ring = g.p[0];
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const ax = ring[j][0], ay = ring[j][1], bx = ring[i][0], by = ring[i][1];
        const dx = (bx - ax) * k, dy = by - ay, l2 = dx * dx + dy * dy;
        let t = l2 ? (((px - ax) * k) * dx + (lat - ay) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
        const d = Math.hypot((px - ax) * k - t * dx, (lat - ay) - t * dy) * 111;
        if (d < best) best = d;
      }
    }
  }
  return best;
}
// 「場所」欄から国名を取り出す（"パリ7区（フランス）" "ドイツ・クンツェルザウ" "東京都…" など）
function countryFromPlace(place) {
  const toks = String(place || '').normalize('NFKC').split(/[・\s／/（）()、,，]+/).filter(Boolean);
  for (const t of toks) {
    const name = COUNTRY_ALIAS[t] || t;
    if (countryInfoByName.has(name)) return name;
  }
  return toks.some(t => PREF_RE.test(t)) ? '日本' : null;
}
const PREF_RE = /^(北海道|京都府|大阪府|東京都|.{2,3}?県)/;
function prefectureOf(place) {
  for (const t of String(place || '').normalize('NFKC').split(/[・\s／/（）()、,，]+/)) { const m = t.match(PREF_RE); if (m) return m[1]; }
  return null;
}
const sameCountry = (a, b) => a === b || SAME_GROUPS.some(g => g.includes(a) && g.includes(b));


// 設計者欄 → 設計者キーの配列。
//  ・別名表にある人は 'g:id' に統合（表記ゆれ・英語名・事務所名をまとめる）
//  ・別名表に無い人も、「／ ＋ 、」で区切られた複数名を1人ずつ 'd:名前' として拾う（自動で選択肢が増える）
const DES_JUNK = /^(partners?|associates?|and|co\.?|ltd\.?|inc\.?|不明|不詳|—|-|他|ほか|など)$/i;
const DES_SUFFIX = /(建築都市設計事務所|建築設計事務所|建築研究所|設計事務所|設計工場|設計チーム|設計団|設計系譜|アーキテクツ|\s+architects?|\s+associates|\s+and associates)$/i;
function designerKeys(designer, txt) {
  const keys = [];
  const add = k => { if (!keys.includes(k)) keys.push(k); };
  const raw = String(designer || '').normalize('NFKC').trim();
  if (!raw || /^(不明|不詳|—|-)$/.test(raw)) return keys;
  for (const g of ALIAS) if (g.matchers.some(m => m(txt))) add('g:' + g.id);
  // かっこ内は補足（役割・別名・人名の列挙）なので、区切りで分解する前に外す
  let main = raw.replace(/[（(][^）)]*[）)]/g, ' ').trim();
  if (!main) main = raw.replace(/[（()）]/g, ' ').trim();
  for (let part of main.split(/[／/＋+、,，;；]/)) {
    part = part.replace(/(ほか|など)$/, '').trim();
    const pt = { lower: lowerNFKC(part), norm: norm(part) };
    if (ALIAS.some(g => g.matchers.some(m => m(pt)))) continue;        // 別名表の人は上で追加済み
    part = part.replace(DES_SUFFIX, '').trim();
    if (!part || DES_JUNK.test(part) || /^[A-Za-z]{1,2}$/.test(part)) continue;   // "DS+R" の断片などは捨てる
    add('d:' + part);
  }
  return keys;
}

let enrichedFor = null;
function enrich() {
  if (!st.buildings.length) return;
  if (!countryInfoByName) buildCountryTables();
  const haveGeo = st.geoFeatures.length > 0;
  if (haveGeo && !geoIndex) buildGeoIndex();
  const bs = st.buildings;
  for (const b of bs) {
    // 年代
    b.era = b.yearNum == null ? 'e6' : ERAS.find(e => e.test && e.test(b.yearNum)).key;
    // 国・地域
    const placeC = countryFromPlace(b.place);
    let geoC = null, geoName = null;
    if (haveGeo) { geoC = countryAt(b.lng, b.lat); geoName = geoC ? (idToCountry(geoC.id) || {}).name : null; }
    const country = placeC || geoName || null;
    const cont = (country && countryInfoByName.get(country)) || (geoC && (idToCountry(geoC.id) || {}).cont) || 'その他';
    b.country = country;
    b.reg = REGION_KEY[String(cont).split('/')[0]] || 'other';
    const pref = country === '日本' ? prefectureOf(b.place) : null;
    b.areas = [country || '不明', pref].filter(Boolean);
    // 場所欄の国と、座標が指す国が違う → 座標の入力ミスの可能性
    b.coordWarn = null;
    if (placeC && geoC && geoC.inside && geoName && !sameCountry(placeC, geoName)) {
      // 地図データ(110m)は粗いので、国境付近(25km以内)や、地図に無い小国(シンガポール等)は警告しない
      const dd = distanceToCountryKm(b.lng, b.lat, placeC);
      if (dd != null && dd > 25) {
        b.coordWarn = `座標は「${geoName}」の国内を指していますが、場所欄は「${placeC}」です。座標が間違っている可能性があります。`;
      }
    }
    // 設計者キー
    const txt = { lower: lowerNFKC(b.designer), norm: norm(b.designer) };
    b.desKeys = designerKeys(b.designer, txt);
    // 検索用
    const en = (b.name.match(/[（(]([A-Za-z0-9 .'&\-]+)[）)]/) || [])[1] || '';
    const aliasTerms = b.desKeys.filter(k => k[0] === 'g').map(k => ALIAS_BY_ID[k.slice(2)].nTerms.join(' ')).join(' ');
    const cat = CAT_BY_KEY[b.cat] || CAT_OTHER;
    b.n = {
      name: norm(b.name.replace(/[（(][A-Za-z0-9 .'&\-]+[）)]/g, '')),
      en: norm(en + ' ' + b.searchName),
      full: norm(b.name),
      des: norm(b.designer) + ' ' + aliasTerms,   // 空白は区切りとして残す（別名どうしを混ぜない）
      place: norm(b.place + ' ' + (b.areas.join(' '))),
      usage: norm(b.usage + ' ' + cat.label),
      year: norm(b.year),
      no: b.no,
    };
    b.bg = null;
  }
  buildIndexes();
  enrichedFor = bs;
}
// 設計者・エリアの一覧（全件ぶん）を集計しておく
let DES_INDEX = new Map(), AREA_INDEX = new Map();
function buildIndexes() {
  DES_INDEX = new Map(); AREA_INDEX = new Map();
  for (const b of st.buildings) {
    for (const k of b.desKeys) {
      let e = DES_INDEX.get(k);
      if (!e) {
        const g = k[0] === 'g' ? ALIAS_BY_ID[k.slice(2)] : null;
        const label = g ? g.label : k.slice(2);
        e = { key: k, label, norm: g ? g.nTerms.join(' ') : norm(label), n: 0 };
        DES_INDEX.set(k, e);
      }
      e.n++;
    }
    for (const a of b.areas) { let e = AREA_INDEX.get(a); if (!e) { e = { key: a, label: a, norm: norm(a), n: 0 }; AREA_INDEX.set(a, e); } e.n++; }
  }
}

// ───────────────────────────────────────────────────────
// 4. 検索エンジン
// ───────────────────────────────────────────────────────
const FIELD_W = [['name',1.0],['en',0.95],['full',0.9],['des',0.7],['place',0.6],['usage',0.5],['year',0.5],['no',0.3]];
function tokenize(q) { return String(q || '').split(/[\s　]+/).map(norm).filter(Boolean); }
function scoreBuilding(b, tokens) {
  let total = 0;
  for (const t of tokens) {
    let best = 0;
    for (const [f, w] of FIELD_W) {
      const s = b.n[f]; if (!s) continue;
      let sc = 0;
      if (f === 'no' || f === 'year') { if (s === t) sc = 100; }
      else if (f === 'des') {
        // 設計者欄は空白区切りの各語で判定
        for (const part of s.split(' ')) { if (!part) continue; const x = part === t ? 100 : part.startsWith(t) ? 70 : part.includes(t) ? 45 : 0; if (x > sc) sc = x; }
      } else sc = s === t ? 100 : s.startsWith(t) ? 70 : s.includes(t) ? 45 : 0;
      if (sc) best = Math.max(best, sc * w);
    }
    if (!best) return 0;
    total += best;
  }
  return total;
}
function bigrams(s) { const a = new Set(); for (let i = 0; i < s.length - 1; i++) a.add(s.slice(i, i + 2)); return a; }
function fuzzyScore(b, t) {
  if (!b.bg) b.bg = [bigrams(b.n.name), bigrams(b.n.en)];
  const q = bigrams(t); if (!q.size) return 0;
  let best = 0;
  for (const g of b.bg) { if (!g.size) continue; let inter = 0; for (const x of q) if (g.has(x)) inter++; best = Math.max(best, 2 * inter / (q.size + g.size)); }
  return best;
}
function searchBuildings(q, limit = 1e9) {
  const tokens = tokenize(q);
  if (!tokens.length) return { hits: [], fuzzy: false };
  let hits = [];
  for (const b of st.buildings) { const s = scoreBuilding(b, tokens); if (s > 0) hits.push([s, b]); }
  let fuzzy = false;
  if (hits.length < 3 && tokens.join('').length >= 3) {
    // 打ち間違い救済: 2文字連続の一致率で近いものを拾う
    const joined = tokens.join('');
    const have = new Set(hits.map(h => h[1]._idx));
    for (const b of st.buildings) { if (have.has(b._idx)) continue; const f = fuzzyScore(b, joined); if (f >= 0.5) hits.push([f * 40, b]); }
    fuzzy = hits.length > have.size;
  }
  hits.sort((a, b) => b[0] - a[0] || a[1]._idx - b[1]._idx);
  return { hits: hits.slice(0, limit).map(h => h[1]), all: hits.length, fuzzy };
}

// ───────────────────────────────────────────────────────
// 5. 絞り込み状態
// ───────────────────────────────────────────────────────
const F = { cat: new Set(), era: new Set(), reg: new Set(), des: null, desLabel: '', area: null, q: '' };
let kwSet = null;      // キーワード絞り込みに一致した建築物の _idx
let sortMode = 'near';
const anyFilter = () => F.cat.size || F.era.size || F.reg.size || F.des || F.area || F.q;
function passes(b, skip) {
  if (skip !== 'cat' && F.cat.size && !F.cat.has(b.cat)) return false;
  if (skip !== 'era' && F.era.size && !F.era.has(b.era)) return false;
  if (skip !== 'reg' && F.reg.size && !F.reg.has(b.reg)) return false;
  if (F.des && !b.desKeys.includes(F.des)) return false;
  if (F.area && !b.areas.includes(F.area)) return false;
  if (kwSet && !kwSet.has(b._idx)) return false;
  return true;
}
function facetCounts() {
  const out = { cat: {}, era: {}, reg: {} };
  for (const b of st.buildings) {
    if (passes(b, 'cat')) out.cat[b.cat] = (out.cat[b.cat] || 0) + 1;
    if (passes(b, 'era')) out.era[b.era] = (out.era[b.era] || 0) + 1;
    if (passes(b, 'reg')) out.reg[b.reg] = (out.reg[b.reg] || 0) + 1;
  }
  return out;
}
function visibleBuildings() { return st.buildings.filter(b => !b.hidden); }

function applyFilters(opts = {}) {
  kwSet = null;
  if (F.q) kwSet = new Set(searchBuildings(F.q).hits.map(b => b._idx));
  let n = 0;
  for (const b of st.buildings) { b.hidden = !passes(b); if (!b.hidden) n++; }
  if (st.selectedBldg !== null && st.buildings[st.selectedBldg].hidden) { hideBldgPanel(); }
  updateFilterBar(n);
  refreshList(true);
  render();
  scheduleHash();
  if (opts.fit && n) fitVisible();
}
function fitVisible() {
  const vis = visibleBuildings();
  if (vis.length) fitBounds(vis.map(b => [b.lng, b.lat]));
}
function clearFilters(keepFit) {
  F.cat.clear(); F.era.clear(); F.reg.clear(); F.des = null; F.desLabel = ''; F.area = null; F.q = '';
  applyFilters({ fit: false });
  if (!keepFit) toast('絞り込みを解除しました');
}

// ───────────────────────────────────────────────────────
// 6. 絞り込みバー
// ───────────────────────────────────────────────────────
const FACETS = {
  des: { title: '設計者' },
  cat: { title: '用途', rows: () => CAT_LIST.map(c => ({ key: c.key, label: c.label, color: st.theme === 'dark' ? c.dark : c.light })) },
  era: { title: '年代', rows: () => ERAS.map(e => ({ key: e.key, label: e.label })) },
  reg: { title: '地域', rows: () => REGIONS.map(r => ({ key: r.key, label: r.label })) },
};
let openFacet = null;
function updateFilterBar(nVisible) {
  const total = st.buildings.length;
  if (nVisible == null) nVisible = visibleBuildings().length;
  $('fstat-n').textContent = nVisible; $('fstat-total').textContent = total;
  document.querySelectorAll('#filterbar .fbtn[data-facet]').forEach(btn => {
    const f = btn.dataset.facet, n = f === 'des' ? (F.des ? 1 : 0) : F[f].size;
    btn.classList.toggle('on', n > 0);
    btn.querySelector('.fbadge').textContent = n ? n : '';
  });
  $('fclear').classList.toggle('hidden', !anyFilter());
  // タグ（設計者 / エリア / キーワード）
  const tags = [];
  if (F.des) tags.push(['des', '👤', F.desLabel]);
  if (F.area) tags.push(['area', '📍', F.area]);
  if (F.q) tags.push(['q', '🔍', F.q]);
  $('ftags').innerHTML = tags.map(([k, ic, t]) => `<span class="ftag" data-k="${k}">${ic} ${esc(t)}<button aria-label="解除" data-k="${k}">✕</button></span>`).join('');
  $('btn-list').classList.toggle('on', !$('list-panel').classList.contains('hidden'));
  $('btn-list').setAttribute('aria-pressed', String(!$('list-panel').classList.contains('hidden')));
  if (openFacet) renderFacetMenu();
}
$('ftags').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = b.dataset.k;
  if (k === 'des') { F.des = null; F.desLabel = ''; } else if (k === 'area') F.area = null; else if (k === 'q') F.q = '';
  applyFilters();
});
$('fclear').addEventListener('click', () => clearFilters());

function renderFacetMenu() {
  if (openFacet === 'des') { renderDesMenu(); return; }
  const f = openFacet, menu = $('fmenu'), counts = facetCounts()[f];
  const rows = FACETS[f].rows();
  menu.innerHTML = `<div class="fm-head">${FACETS[f].title}<button class="fm-clear" ${F[f].size ? '' : 'disabled'}>クリア</button></div>` +
    rows.map(r => {
      const n = counts[r.key] || 0, on = F[f].has(r.key);
      return `<button class="frow${on ? ' on' : ''}${n === 0 && !on ? ' zero' : ''}" data-key="${r.key}" role="menuitemcheckbox" aria-checked="${on}">
        <span class="fchk">${on ? '✓' : ''}</span>${r.color ? `<span class="ldot" style="background:${r.color}"></span>` : ''}
        <span class="fl">${esc(r.label)}</span><span class="fn">${n}</span></button>`;
    }).join('');
}
function positionMenu(btn) {
  const menu = $('fmenu'), r = btn.getBoundingClientRect();
  menu.style.top = (r.bottom + 8) + 'px';
  menu.style.left = Math.max(8, Math.min(window.innerWidth - menu.offsetWidth - 8, r.left)) + 'px';
}
// 設計者メニュー: 検索ボックス付きの全員リスト（人数が増えても探せる）
function renderDesMenu() {
  const menu = $('fmenu');
  if (!menu.querySelector('.fm-search')) {
    menu.innerHTML = `<div class="fm-head">設計者<button class="fm-clear">クリア</button></div>
      <input class="fm-search" type="search" placeholder="設計者名で絞り込み（英語・かな可）" autocomplete="off" aria-label="設計者を検索">
      <div class="fm-list"></div>`;
    const inp = menu.querySelector('.fm-search');
    inp.addEventListener('input', fillDesList);
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') { const r = menu.querySelector('.fm-list .frow'); if (r) r.click(); }
      else if (e.key === 'Escape') { closeFacet(); }
    });
  }
  menu.querySelector('.fm-clear').disabled = !F.des;
  fillDesList();
}
function fillDesList() {
  const menu = $('fmenu'), list = menu.querySelector('.fm-list'); if (!list) return;
  const tokens = tokenize(menu.querySelector('.fm-search').value);
  const counts = {};
  for (const b of st.buildings) if (passes(b, 'des')) for (const k of b.desKeys) counts[k] = (counts[k] || 0) + 1;
  const rows = [...DES_INDEX.values()]
    .filter(e => (counts[e.key] || e.key === F.des) && (!tokens.length || tokens.every(t => e.norm.split(' ').some(p => p.includes(t)))))
    .map(e => ({ ...e, c: counts[e.key] || 0 }))
    .sort((a, b) => b.c - a.c || a.label.localeCompare(b.label, 'ja'));
  list.innerHTML = rows.map(e => `<button class="frow${e.key === F.des ? ' on' : ''}" data-des="${esc(e.key)}" data-label="${esc(e.label)}" role="menuitemradio" aria-checked="${e.key === F.des}">
      <span class="fchk">${e.key === F.des ? '✓' : ''}</span><span class="fl">${esc(e.label)}</span><span class="fn">${e.c}</span></button>`).join('')
    || '<div class="lempty">該当する設計者がいません</div>';
  menu.querySelector('.fm-head').firstChild.textContent = `設計者（${rows.length}人）`;
}
function openDesMenu(q) {
  const btn = document.querySelector('#filterbar .fbtn[data-facet="des"]');
  if (openFacet !== 'des') toggleFacet('des', btn);
  const inp = $('fmenu').querySelector('.fm-search');
  if (inp) { inp.value = q || ''; fillDesList(); inp.focus(); }
}
function toggleFacet(f, btn) {
  if (openFacet === f) { closeFacet(); return; }
  openFacet = f; $('fmenu').innerHTML = ''; $('fmenu').classList.toggle('wide', f === 'des'); renderFacetMenu();
  $('fmenu').classList.remove('hidden'); positionMenu(btn);
  document.querySelectorAll('#filterbar .fbtn[data-facet]').forEach(b => b.classList.toggle('open', b === btn));
}
function closeFacet() {
  openFacet = null; $('fmenu').classList.add('hidden');
  document.querySelectorAll('#filterbar .fbtn[data-facet]').forEach(b => b.classList.remove('open'));
}
document.querySelectorAll('#filterbar .fbtn[data-facet]').forEach(btn =>
  btn.addEventListener('click', e => { e.stopPropagation(); toggleFacet(btn.dataset.facet, btn); }));
$('fmenu').addEventListener('click', e => {
  e.stopPropagation();
  const f = openFacet; if (!f) return;
  if (e.target.closest('.fm-clear')) {
    if (f === 'des') { F.des = null; F.desLabel = ''; closeFacet(); } else F[f].clear();
    applyFilters({ fit: true }); return;
  }
  const row = e.target.closest('.frow'); if (!row) return;
  if (f === 'des') {
    const k = row.dataset.des;
    if (F.des === k) { F.des = null; F.desLabel = ''; applyFilters({ fit: false }); }
    else { closeFacet(); showListForFilter(); F.des = k; F.desLabel = row.dataset.label; applyFilters({ fit: true }); }
    return;
  }
  const k = row.dataset.key;
  if (F[f].has(k)) F[f].delete(k); else F[f].add(k);
  applyFilters({ fit: false });
});
document.addEventListener('click', e => { if (openFacet && !e.target.closest('#fmenu')) closeFacet(); });
window.addEventListener('resize', () => { if (openFacet) { const b = document.querySelector(`#filterbar .fbtn[data-facet="${openFacet}"]`); if (b) positionMenu(b); } });

// ───────────────────────────────────────────────────────
// 7. 検索ボックス
// ───────────────────────────────────────────────────────
const sinput = $('search-input'), sres = $('search-results');
let sItems = [], sActive = -1;

function highlight(text, tokensRaw) {
  let out = esc(text);
  const low = text.toLowerCase();
  for (const t of tokensRaw) {
    const i = low.indexOf(t.toLowerCase());
    if (i >= 0) {
      const seg = text.slice(i, i + t.length);
      out = esc(text.slice(0, i)) + '<mark>' + esc(seg) + '</mark>' + esc(text.slice(i + t.length));
      break;
    }
  }
  return out;
}
function groupCandidates(q, desLimit, areaLimit) {
  const tokens = tokenize(q);
  const match = e => !tokens.length || tokens.every(t => e.norm.split(' ').some(p => p.includes(t)));
  const rank = e => (tokens.length && tokens.every(t => e.norm.split(' ').some(p => p.startsWith(t))) ? 0 : 1);
  const pick = (m, lim) => { const all = [...m.values()].filter(match).sort((a, b) => rank(a) - rank(b) || b.n - a.n || a.label.localeCompare(b.label, 'ja')); return { list: all.slice(0, lim), total: all.length }; };
  const d = pick(DES_INDEX, desLimit), a = pick(AREA_INDEX, areaLimit);
  return { des: d.list, desTotal: d.total, area: a.list, areaTotal: a.total };
}
function renderSearch() {
  const q = sinput.value.trim();
  const tokensRaw = q.split(/[\s　]+/).filter(Boolean);
  sItems = [];
  let html = '';
  const sec = (title, rows) => { if (rows.length) html += `<div class="sr-sec">${title}</div>` + rows.join(''); };
  const bRow = b => {
    const i = sItems.push({ kind: 'b', idx: b._idx }) - 1;
    const col = pinColor(b, st.theme === 'dark');
    return `<div class="sri" data-i="${i}" role="option"><span class="ldot" style="background:${col}"></span><div class="sri-main"><div class="sri-name">${highlight(b.name, tokensRaw)}</div><div class="sri-sub">${esc([b.place, b.year, b.designer && !/^(不明|不詳)$/.test(b.designer) ? b.designer : ''].filter(Boolean).join(' · '))}</div></div></div>`;
  };
  const desAllRow = (query, total, shown) => {
    if (total <= shown && query) return [];
    const i = sItems.push({ kind: 'des-all', q: query }) - 1;
    const label = query ? `「${esc(query)}」に合う設計者をすべて見る（${total}人）` : `すべての設計者を見る（${total}人）`;
    return [`<div class="sri kw" data-i="${i}" role="option"><span class="sri-ic">👤</span><div class="sri-main"><div class="sri-name">${label}</div></div></div>`];
  };
  const gRow = (kind, e, icon) => {
    const i = sItems.push({ kind, key: e.key, label: e.label }) - 1;
    return `<div class="sri grp" data-i="${i}" role="option"><span class="sri-ic">${icon}</span><div class="sri-main"><div class="sri-name">${highlight(e.label, tokensRaw)}</div></div><span class="sri-n">${e.n}件</span></div>`;
  };
  if (!q) {
    const g = groupCandidates('', 12, 8);
    sec('設計者から探す', g.des.map(e => gRow('des', e, '👤')).concat(desAllRow('', g.desTotal, g.des.length)));
    sec('エリアから探す', g.area.map(e => gRow('area', e, '📍')));
    html += `<div class="sr-hint">建築物名・設計者・都市・国・用途・竣工年で検索できます（ひらがな／カタカナ／英語OK）</div>`;
  } else {
    const r = searchBuildings(q, 8);
    const g = groupCandidates(q, 5, 3);
    sec('建築物' + (r.all > 8 ? `<span class="sr-more">${r.all}件中 上位8件</span>` : ''), r.hits.map(bRow));
    sec('設計者', g.des.map(e => gRow('des', e, '👤')).concat(desAllRow(q, g.desTotal, g.des.length)));
    sec('エリア', g.area.map(e => gRow('area', e, '📍')));
    if (r.all > 1) {
      const i = sItems.push({ kind: 'kw' }) - 1;
      html += `<div class="sri kw" data-i="${i}" role="option"><span class="sri-ic">🔍</span><div class="sri-main"><div class="sri-name">「${esc(q)}」に一致する${r.all}件をすべて表示</div><div class="sri-sub">Shift + Enter</div></div></div>`;
    }
    if (r.fuzzy && r.hits.length) html = `<div class="sr-hint">もしかして：近い表記の結果を表示しています</div>` + html;
    if (!sItems.length) html = `<div class="sr-empty">「${esc(q)}」に一致するものがありません。<br>別の表記（英語名・カタカナ・設計者名など）をお試しください。</div>`;
  }
  sres.innerHTML = html;
  sActive = sItems.length && q ? 0 : -1;
  paintActive();
  openSearch();
}
function paintActive() {
  sres.querySelectorAll('.sri').forEach(el => el.classList.toggle('act', +el.dataset.i === sActive));
  const a = sres.querySelector('.sri.act'); if (a) a.scrollIntoView({ block: 'nearest' });
}
function openSearch() { sres.classList.add('open'); sinput.setAttribute('aria-expanded', 'true'); }
function closeSearch() { sres.classList.remove('open'); sinput.setAttribute('aria-expanded', 'false'); }

function activateSearchItem(it) {
  if (!it) return;
  if (it.kind === 'b') {
    revealBuilding(it.idx);
    selectBuilding(it.idx, { fly: true });
  } else if (it.kind === 'des') {
    showListForFilter(); F.des = it.key; F.desLabel = it.label; applyFilters({ fit: true });
  } else if (it.kind === 'area') {
    showListForFilter(); F.area = it.key; applyFilters({ fit: true });
  } else if (it.kind === 'des-all') {
    closeSearch(); sinput.value = ''; sinput.blur();
    setTimeout(() => openDesMenu(it.q || ''), 0);   // 同じクリックで閉じられないよう1拍おく
    return;
  } else if (it.kind === 'kw') {
    showListForFilter(); F.q = sinput.value.trim(); applyFilters({ fit: true });
  }
  closeSearch(); sinput.value = ''; sinput.blur();
}
function revealBuilding(idx) {
  if (st.buildings[idx].hidden) { clearFilters(true); toast('絞り込みを解除して表示しました'); }
}
function showListForFilter() { if (!isMobile()) setListOpen(true); }

let sTimer = 0;
sinput.addEventListener('input', () => { clearTimeout(sTimer); sTimer = setTimeout(renderSearch, 60); });
sinput.addEventListener('focus', () => { closeFacet(); if (st.buildings.length) renderSearch(); });
sinput.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') { e.preventDefault(); if (sItems.length) { sActive = (sActive + 1) % sItems.length; paintActive(); } }
  else if (e.key === 'ArrowUp') { e.preventDefault(); if (sItems.length) { sActive = (sActive - 1 + sItems.length) % sItems.length; paintActive(); } }
  else if (e.key === 'Enter') {
    e.preventDefault();
    // Enter: 選択中の候補を開く / Shift+Enter: 一致する全件を地図に表示
    const kwIdx = sItems.findIndex(x => x.kind === 'kw');
    if ((e.shiftKey || e.ctrlKey || e.metaKey) && kwIdx >= 0) activateSearchItem(sItems[kwIdx]);
    else if (sActive >= 0 && sItems[sActive]) activateSearchItem(sItems[sActive]);
  }
  else if (e.key === 'Escape') { sinput.value = ''; closeSearch(); sinput.blur(); }
});
sres.addEventListener('mousedown', e => e.preventDefault());   // 入力欄のフォーカスを保つ
sres.addEventListener('click', e => { const el = e.target.closest('.sri'); if (el) activateSearchItem(sItems[+el.dataset.i]); });
sres.addEventListener('mousemove', e => { const el = e.target.closest('.sri'); if (el && +el.dataset.i !== sActive) { sActive = +el.dataset.i; paintActive(); } });
sinput.addEventListener('blur', () => setTimeout(closeSearch, 120));
document.addEventListener('keydown', e => {
  const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '');
  if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (!typing && e.key === '/')) { e.preventDefault(); sinput.focus(); sinput.select(); }
  if (e.key === 'Escape') { if (openFacet) closeFacet(); }
});

// ───────────────────────────────────────────────────────
// 8. 一覧パネル（画面に見えている建築物と連動）
// ───────────────────────────────────────────────────────
const LIST_CAP = 120;
let listTimer = 0;
function setListOpen(on) {
  $('list-panel').classList.toggle('hidden', !on);
  document.body.classList.toggle('list-open', on);
  if (on && isMobile()) hideBldgPanel();
  updateFilterBar(); refreshList(true); scheduleHash();
}
$('btn-list').addEventListener('click', () => setListOpen($('list-panel').classList.contains('hidden')));
$('list-close').addEventListener('click', () => setListOpen(false));
$('list-sort').addEventListener('change', e => { sortMode = e.target.value; refreshList(true); scheduleHash(); });
$('list-inview').addEventListener('change', () => refreshList(true));

function inViewport(b) {
  const [x, y] = project(b.lng, b.lat);
  return x >= 0 && x <= canvas.width && y >= 0 && y <= canvas.height;
}
function refreshList(immediate) {
  if ($('list-panel').classList.contains('hidden')) return;
  clearTimeout(listTimer);
  if (immediate) renderList(); else listTimer = setTimeout(renderList, 160);
}
function renderList() {
  const inview = $('list-inview').checked;
  let arr = visibleBuildings();
  const matched = arr.length;
  if (inview) arr = arr.filter(inViewport);
  const cx = canvas.width / 2, cy = canvas.height / 2;
  if (sortMode === 'near') {
    const d = new Map(arr.map(b => { const [x, y] = project(b.lng, b.lat); return [b, Math.hypot(x - cx, y - cy)]; }));
    arr.sort((a, b) => d.get(a) - d.get(b));
  } else if (sortMode === 'year' || sortMode === 'yearDesc') {
    const dir = sortMode === 'year' ? 1 : -1;
    arr.sort((a, b) => { if (a.yearNum == null) return 1; if (b.yearNum == null) return -1; return (a.yearNum - b.yearNum) * dir; });
  } else arr.sort((a, b) => a.name.localeCompare(b.name, 'ja'));
  $('list-title-text').textContent = F.des ? F.desLabel : F.area ? F.area : F.q ? `「${F.q}」` : '一覧';
  $('list-count').textContent = inview ? `画面内 ${arr.length} / 該当 ${matched}件` : `${matched}件`;
  const dark = st.theme === 'dark';
  const rows = arr.slice(0, LIST_CAP).map(b => `<div class="lrow${b._idx === st.selectedBldg ? ' sel' : ''}" data-idx="${b._idx}" tabindex="0" role="button">
      <span class="ldot${b.approx ? ' hollow' : ''}" style="--c:${pinColor(b, dark)}"></span>
      <div class="lmain"><div class="lname">${esc(b.name)}</div><div class="lsub">${esc([b.place, b.year].filter(Boolean).join(' · '))}${b.approx ? ' · <span class="lapprox">座標概算</span>' : ''}</div></div></div>`).join('');
  $('list-body').innerHTML = rows || `<div class="lempty">${inview ? 'この範囲に該当する建築物はありません。<br>地図を動かすか、「表示範囲のみ」を外してください。' : '該当する建築物はありません。'}</div>`;
  if (arr.length > LIST_CAP) $('list-body').insertAdjacentHTML('beforeend', `<div class="lmore">ほか ${arr.length - LIST_CAP} 件（地図を拡大するか、絞り込むと表示されます）</div>`);
}
$('list-body').addEventListener('click', e => {
  const row = e.target.closest('.lrow'); if (!row) return;
  selectBuilding(+row.dataset.idx, { fly: true });
});
$('list-body').addEventListener('keydown', e => { if (e.key === 'Enter') { const row = e.target.closest('.lrow'); if (row) selectBuilding(+row.dataset.idx, { fly: true }); } });
$('list-body').addEventListener('mouseover', e => {
  const row = e.target.closest('.lrow'); const i = row ? +row.dataset.idx : null;
  if (i !== st.hoveredBldg) { st.hoveredBldg = i; render(); }
});
$('list-body').addEventListener('mouseleave', () => { if (st.hoveredBldg !== null) { st.hoveredBldg = null; render(); } });

// ───────────────────────────────────────────────────────
// 9. パネルのボタン（同じ設計者／リンクをコピー）
// ───────────────────────────────────────────────────────
function updatePanelButtons() {
  const i = st.selectedBldg; const btn = $('bldg-same');
  if (i === null) return;
  const b = st.buildings[i], key = b.desKeys[0];
  if (!key) { btn.style.display = 'none'; return; }
  const n = st.buildings.filter(x => x.desKeys.includes(key)).length;
  btn.style.display = n > 1 ? '' : 'none';
  btn.textContent = `同じ設計者の作品 (${n})`;
}
$('bldg-same').addEventListener('click', () => {
  const b = st.buildings[st.selectedBldg]; if (!b || !b.desKeys[0]) return;
  const key = b.desKeys[0];
  F.des = key; F.desLabel = key[0] === 'g' ? ALIAS_BY_ID[key.slice(2)].label : key.slice(2);
  showListForFilter(); applyFilters({ fit: true });
});
$('bldg-share').addEventListener('click', async () => {
  writeHashNow();
  const url = location.href;
  try { await navigator.clipboard.writeText(url); toast('この建築物へのリンクをコピーしました'); }
  catch (_) { window.prompt('このリンクをコピーしてください', url); }
});

// ───────────────────────────────────────────────────────
// 10. URLの状態保存・復元   #b=建築No&v=緯度,経度,拡大率&cat=..&era=..&reg=..&des=..&area=..&q=..&list=1&sort=..
// ───────────────────────────────────────────────────────
let hashReady = false, hashTimer = 0;
function scheduleHash() { if (!hashReady) return; clearTimeout(hashTimer); hashTimer = setTimeout(writeHashNow, 350); }
function writeHashNow() {
  if (!hashReady) return;
  const p = new URLSearchParams();
  if (st.selectedBldg !== null) p.set('b', st.buildings[st.selectedBldg].no);
  const v = viewCenter();
  if (Math.abs(v.scale - 1) > 0.02 || Math.abs(v.lng - 10) > 0.5 || Math.abs(v.lat) > 0.5) p.set('v', `${v.lat.toFixed(4)},${v.lng.toFixed(4)},${+v.scale.toPrecision(4)}`);
  if (F.cat.size) p.set('cat', [...F.cat].join(','));
  if (F.era.size) p.set('era', [...F.era].join(','));
  if (F.reg.size) p.set('reg', [...F.reg].join(','));
  if (F.des) p.set('des', F.des);
  if (F.area) p.set('area', F.area);
  if (F.q) p.set('q', F.q);
  if (!$('list-panel').classList.contains('hidden')) p.set('list', '1');
  if (sortMode !== 'near') p.set('sort', sortMode);
  if (st.theme === 'light') p.set('theme', 'light');
  const h = p.toString();
  try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch (_) {}
}
function applyHash() {
  const p = new URLSearchParams(location.hash.replace(/^#/, ''));
  const set = (k, S) => { S.clear(); (p.get(k) || '').split(',').filter(Boolean).forEach(x => S.add(x)); };
  set('cat', F.cat); set('era', F.era); set('reg', F.reg);
  F.des = p.get('des') || null;
  F.desLabel = F.des ? (F.des[0] === 'g' && ALIAS_BY_ID[F.des.slice(2)] ? ALIAS_BY_ID[F.des.slice(2)].label : F.des.slice(2)) : '';
  F.area = p.get('area') || null;
  F.q = p.get('q') || '';
  if (['near', 'year', 'yearDesc', 'name'].includes(p.get('sort'))) { sortMode = p.get('sort'); $('list-sort').value = sortMode; }
  if (p.get('theme') === 'light') $('btn-theme-light').click();
  if (p.get('list') === '1' && !isMobile()) { $('list-panel').classList.remove('hidden'); document.body.classList.add('list-open'); }
  applyFilters();
  const no = p.get('b');
  const bi = no ? st.buildings.findIndex(b => b.no === no) : -1;
  const v = (p.get('v') || '').split(',').map(Number);
  if (bi >= 0) {
    if (st.buildings[bi].hidden) { clearFilters(true); }
    selectBuilding(bi);
    if (v.length === 3 && v.every(isFinite)) setView(v[1], v[0], v[2]);
    else flyTo(st.buildings[bi].lng, st.buildings[bi].lat, focusScale(), { dur: 900 });
  } else if (v.length === 3 && v.every(isFinite)) setView(v[1], v[0], v[2]);
  else if (anyFilter()) fitVisible();
  hashReady = true;
  refreshList(true);
}
window.addEventListener('hashchange', () => { if (hashReady) { hashReady = false; applyHash(); } });

// ───────────────────────────────────────────────────────
// 11. 小物
// ───────────────────────────────────────────────────────
let toastTimer = 0;
function toast(msg, ms = 2600) {
  const t = $('toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), ms);
}
window.atlasToast = toast;

// ───────────────────────────────────────────────────────
// 12. map.js のフックに接続
// ───────────────────────────────────────────────────────
hooks.mapLoaded = () => {
  if (st.buildings.length) { enrichedFor = null; enrich(); applyFilters(); }
};
hooks.dataLoaded = () => {
  enrich();
  F.cat.clear(); F.era.clear(); F.reg.clear(); F.des = null; F.area = null; F.q = '';
  applyFilters();
};
hooks.selectionChanged = () => {
  updatePanelButtons();
  // スマホでは一覧と詳細が同じ場所(下からのシート)に出るため、詳細を開くときは一覧を閉じる
  if (isMobile() && st.selectedBldg !== null && !$('list-panel').classList.contains('hidden')) setListOpen(false);
  refreshList(true); scheduleHash();
};
let lastView = '';
hooks.viewChanged = () => {
  const sig = st.scale + '|' + st.offsetX + '|' + st.offsetY + '|' + canvas.width + 'x' + canvas.height;
  if (sig === lastView) return;          // ホバー等の再描画では何もしない
  lastView = sig; refreshList(false); scheduleHash();
};
hooks.ready = () => { applyHash(); };

// CSVを自動で読めなかった場合の案内（file:// で開いたときなど）
setTimeout(() => {
  if (!st.buildings.length) toast('data.csv を自動で読み込めませんでした。左下の「CSV読込」から data.csv を選択してください。', 9000);
}, 4500);

// 外部から使う（デバッグ・データ確認用）
window.atlasDebug = {
  mismatches: () => st.buildings.filter(b => b.coordWarn).map(b => ({ no: b.no, name: b.name, place: b.place, lat: b.lat, lng: b.lng, warn: b.coordWarn })),
  search: q => searchBuildings(q).hits.map(b => b.name),
  designers: () => [...DES_INDEX.values()].map(e => ({ key: e.key, label: e.label, n: e.n })),
};
})();
