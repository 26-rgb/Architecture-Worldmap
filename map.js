// ═══════════════════════════════════════════════════════
//  ATLAS — Accurate World Map  (TopoJSON + Canvas)
// ═══════════════════════════════════════════════════════

const canvas = document.getElementById('map-canvas');
let ctx = canvas.getContext('2d');
const topCanvas = document.getElementById('map-top');
const topCtx = topCanvas ? topCanvas.getContext('2d') : null;
const baseCtx = ctx;
function mapBase() { return Math.min(canvas.width, canvas.height) * 0.78; }

// ── Country metadata (ISO numeric → info) ────────────
const COUNTRY_INFO = {
  4:  {name:'アフガニスタン',flag:'🇦🇫',capital:'カブール',continent:'アジア',population:'4000万',area:'652,230 km²',currency:'アフガニ'},
  8:  {name:'アルバニア',flag:'🇦🇱',capital:'ティラナ',continent:'ヨーロッパ',population:'280万',area:'28,748 km²',currency:'レク'},
  12: {name:'アルジェリア',flag:'🇩🇿',capital:'アルジェ',continent:'アフリカ',population:'4500万',area:'2,381,741 km²',currency:'ディナール'},
  24: {name:'アンゴラ',flag:'🇦🇴',capital:'ルアンダ',continent:'アフリカ',population:'3400万',area:'1,246,700 km²',currency:'クワンザ'},
  32: {name:'アルゼンチン',flag:'🇦🇷',capital:'ブエノスアイレス',continent:'南アメリカ',population:'4600万',area:'2,780,400 km²',currency:'ペソ'},
  36: {name:'オーストラリア',flag:'🇦🇺',capital:'キャンベラ',continent:'オセアニア',population:'2600万',area:'7,741,220 km²',currency:'豪ドル'},
  40: {name:'オーストリア',flag:'🇦🇹',capital:'ウィーン',continent:'ヨーロッパ',population:'910万',area:'83,871 km²',currency:'ユーロ'},
  50: {name:'バングラデシュ',flag:'🇧🇩',capital:'ダッカ',continent:'アジア',population:'1億6700万',area:'147,570 km²',currency:'タカ'},
  56: {name:'ベルギー',flag:'🇧🇪',capital:'ブリュッセル',continent:'ヨーロッパ',population:'1160万',area:'30,528 km²',currency:'ユーロ'},
  64: {name:'ブータン',flag:'🇧🇹',capital:'ティンプー',continent:'アジア',population:'78万',area:'38,394 km²',currency:'ニュルタム'},
  68: {name:'ボリビア',flag:'🇧🇴',capital:'スクレ',continent:'南アメリカ',population:'1200万',area:'1,098,581 km²',currency:'ボリビアーノ'},
  76: {name:'ブラジル',flag:'🇧🇷',capital:'ブラジリア',continent:'南アメリカ',population:'2億1500万',area:'8,515,767 km²',currency:'レアル'},
  100:{name:'ブルガリア',flag:'🇧🇬',capital:'ソフィア',continent:'ヨーロッパ',population:'680万',area:'110,879 km²',currency:'レフ'},
  104:{name:'ミャンマー',flag:'🇲🇲',capital:'ネピドー',continent:'アジア',population:'5400万',area:'676,578 km²',currency:'チャット'},
  116:{name:'カンボジア',flag:'🇰🇭',capital:'プノンペン',continent:'アジア',population:'1700万',area:'181,035 km²',currency:'リエル'},
  120:{name:'カメルーン',flag:'🇨🇲',capital:'ヤウンデ',continent:'アフリカ',population:'2700万',area:'475,442 km²',currency:'CFAフラン'},
  124:{name:'カナダ',flag:'🇨🇦',capital:'オタワ',continent:'北アメリカ',population:'3800万',area:'9,984,670 km²',currency:'カナダドル'},
  152:{name:'チリ',flag:'🇨🇱',capital:'サンティアゴ',continent:'南アメリカ',population:'1900万',area:'756,102 km²',currency:'ペソ'},
  156:{name:'中国',flag:'🇨🇳',capital:'北京',continent:'アジア',population:'14億1200万',area:'9,596,960 km²',currency:'人民元'},
  170:{name:'コロンビア',flag:'🇨🇴',capital:'ボゴタ',continent:'南アメリカ',population:'5100万',area:'1,141,748 km²',currency:'ペソ'},
  180:{name:'コンゴ民主共和国',flag:'🇨🇩',capital:'キンシャサ',continent:'アフリカ',population:'9900万',area:'2,344,858 km²',currency:'コンゴフラン'},
  188:{name:'コスタリカ',flag:'🇨🇷',capital:'サンホセ',continent:'北アメリカ',population:'510万',area:'51,100 km²',currency:'コロン'},
  191:{name:'クロアチア',flag:'🇭🇷',capital:'ザグレブ',continent:'ヨーロッパ',population:'390万',area:'56,594 km²',currency:'ユーロ'},
  192:{name:'キューバ',flag:'🇨🇺',capital:'ハバナ',continent:'北アメリカ',population:'1100万',area:'109,884 km²',currency:'ペソ'},
  203:{name:'チェコ',flag:'🇨🇿',capital:'プラハ',continent:'ヨーロッパ',population:'1070万',area:'78,868 km²',currency:'コルナ'},
  208:{name:'デンマーク',flag:'🇩🇰',capital:'コペンハーゲン',continent:'ヨーロッパ',population:'590万',area:'42,924 km²',currency:'クローネ'},
  218:{name:'エクアドル',flag:'🇪🇨',capital:'キト',continent:'南アメリカ',population:'1800万',area:'283,561 km²',currency:'米ドル'},
  818:{name:'エジプト',flag:'🇪🇬',capital:'カイロ',continent:'アフリカ',population:'1億500万',area:'1,001,450 km²',currency:'ポンド'},
  231:{name:'エチオピア',flag:'🇪🇹',capital:'アディスアベバ',continent:'アフリカ',population:'1億2000万',area:'1,104,300 km²',currency:'ブル'},
  246:{name:'フィンランド',flag:'🇫🇮',capital:'ヘルシンキ',continent:'ヨーロッパ',population:'550万',area:'338,424 km²',currency:'ユーロ'},
  250:{name:'フランス',flag:'🇫🇷',capital:'パリ',continent:'ヨーロッパ',population:'6780万',area:'551,695 km²',currency:'ユーロ'},
  276:{name:'ドイツ',flag:'🇩🇪',capital:'ベルリン',continent:'ヨーロッパ',population:'8320万',area:'357,114 km²',currency:'ユーロ'},
  288:{name:'ガーナ',flag:'🇬🇭',capital:'アクラ',continent:'アフリカ',population:'3200万',area:'238,533 km²',currency:'セディ'},
  300:{name:'ギリシャ',flag:'🇬🇷',capital:'アテネ',continent:'ヨーロッパ',population:'1050万',area:'131,957 km²',currency:'ユーロ'},
  320:{name:'グアテマラ',flag:'🇬🇹',capital:'グアテマラシティ',continent:'北アメリカ',population:'1700万',area:'108,889 km²',currency:'ケツァル'},
  324:{name:'ギニア',flag:'🇬🇳',capital:'コナクリ',continent:'アフリカ',population:'1300万',area:'245,857 km²',currency:'フラン'},
  340:{name:'ホンジュラス',flag:'🇭🇳',capital:'テグシガルパ',continent:'北アメリカ',population:'1000万',area:'112,492 km²',currency:'レンピーラ'},
  348:{name:'ハンガリー',flag:'🇭🇺',capital:'ブダペスト',continent:'ヨーロッパ',population:'970万',area:'93,028 km²',currency:'フォリント'},
  356:{name:'インド',flag:'🇮🇳',capital:'ニューデリー',continent:'アジア',population:'14億2800万',area:'3,287,263 km²',currency:'ルピー'},
  360:{name:'インドネシア',flag:'🇮🇩',capital:'ジャカルタ',continent:'アジア',population:'2億7700万',area:'1,904,569 km²',currency:'ルピア'},
  364:{name:'イラン',flag:'🇮🇷',capital:'テヘラン',continent:'アジア',population:'8600万',area:'1,648,195 km²',currency:'リヤル'},
  368:{name:'イラク',flag:'🇮🇶',capital:'バグダッド',continent:'アジア',population:'4100万',area:'438,317 km²',currency:'ディナール'},
  372:{name:'アイルランド',flag:'🇮🇪',capital:'ダブリン',continent:'ヨーロッパ',population:'510万',area:'70,273 km²',currency:'ユーロ'},
  376:{name:'イスラエル',flag:'🇮🇱',capital:'エルサレム',continent:'アジア',population:'940万',area:'22,072 km²',currency:'シェケル'},
  380:{name:'イタリア',flag:'🇮🇹',capital:'ローマ',continent:'ヨーロッパ',population:'5970万',area:'301,340 km²',currency:'ユーロ'},
  388:{name:'ジャマイカ',flag:'🇯🇲',capital:'キングストン',continent:'北アメリカ',population:'300万',area:'10,991 km²',currency:'ドル'},
  392:{name:'日本',flag:'🇯🇵',capital:'東京',continent:'アジア',population:'1億2560万',area:'377,915 km²',currency:'円'},
  400:{name:'ヨルダン',flag:'🇯🇴',capital:'アンマン',continent:'アジア',population:'1020万',area:'89,342 km²',currency:'ディナール'},
  398:{name:'カザフスタン',flag:'🇰🇿',capital:'アスタナ',continent:'アジア',population:'1900万',area:'2,724,900 km²',currency:'テンゲ'},
  404:{name:'ケニア',flag:'🇰🇪',capital:'ナイロビ',continent:'アフリカ',population:'5400万',area:'580,367 km²',currency:'シリング'},
  408:{name:'北朝鮮',flag:'🇰🇵',capital:'平壌',continent:'アジア',population:'2600万',area:'120,538 km²',currency:'ウォン'},
  410:{name:'韓国',flag:'🇰🇷',capital:'ソウル',continent:'アジア',population:'5170万',area:'100,363 km²',currency:'ウォン'},
  418:{name:'ラオス',flag:'🇱🇦',capital:'ビエンチャン',continent:'アジア',population:'740万',area:'236,800 km²',currency:'キープ'},
  422:{name:'レバノン',flag:'🇱🇧',capital:'ベイルート',continent:'アジア',population:'540万',area:'10,452 km²',currency:'ポンド'},
  430:{name:'リベリア',flag:'🇱🇷',capital:'モンロビア',continent:'アフリカ',population:'530万',area:'111,369 km²',currency:'ドル'},
  434:{name:'リビア',flag:'🇱🇾',capital:'トリポリ',continent:'アフリカ',population:'700万',area:'1,759,541 km²',currency:'ディナール'},
  440:{name:'リトアニア',flag:'🇱🇹',capital:'ビリニュス',continent:'ヨーロッパ',population:'280万',area:'65,300 km²',currency:'ユーロ'},
  450:{name:'マダガスカル',flag:'🇲🇬',capital:'アンタナナリボ',continent:'アフリカ',population:'2700万',area:'587,041 km²',currency:'アリアリ'},
  484:{name:'メキシコ',flag:'🇲🇽',capital:'メキシコシティ',continent:'北アメリカ',population:'1億2800万',area:'1,964,375 km²',currency:'ペソ'},
  496:{name:'モンゴル',flag:'🇲🇳',capital:'ウランバートル',continent:'アジア',population:'340万',area:'1,564,116 km²',currency:'トゥグルク'},
  504:{name:'モロッコ',flag:'🇲🇦',capital:'ラバト',continent:'アフリカ',population:'3700万',area:'710,850 km²',currency:'ディルハム'},
  508:{name:'モザンビーク',flag:'🇲🇿',capital:'マプト',continent:'アフリカ',population:'3200万',area:'801,590 km²',currency:'メティカル'},
  516:{name:'ナミビア',flag:'🇳🇦',capital:'ウィントフック',continent:'アフリカ',population:'260万',area:'824,292 km²',currency:'ドル'},
  524:{name:'ネパール',flag:'🇳🇵',capital:'カトマンズ',continent:'アジア',population:'3000万',area:'147,181 km²',currency:'ルピー'},
  528:{name:'オランダ',flag:'🇳🇱',capital:'アムステルダム',continent:'ヨーロッパ',population:'1770万',area:'41,543 km²',currency:'ユーロ'},
  554:{name:'ニュージーランド',flag:'🇳🇿',capital:'ウェリントン',continent:'オセアニア',population:'510万',area:'270,467 km²',currency:'NZドル'},
  558:{name:'ニカラグア',flag:'🇳🇮',capital:'マナグア',continent:'北アメリカ',population:'660万',area:'130,373 km²',currency:'コルドバ'},
  562:{name:'ニジェール',flag:'🇳🇪',capital:'ニアメ',continent:'アフリカ',population:'2500万',area:'1,267,000 km²',currency:'CFAフラン'},
  566:{name:'ナイジェリア',flag:'🇳🇬',capital:'アブジャ',continent:'アフリカ',population:'2億1600万',area:'923,768 km²',currency:'ナイラ'},
  578:{name:'ノルウェー',flag:'🇳🇴',capital:'オスロ',continent:'ヨーロッパ',population:'540万',area:'385,207 km²',currency:'クローネ'},
  586:{name:'パキスタン',flag:'🇵🇰',capital:'イスラマバード',continent:'アジア',population:'2億3000万',area:'881,913 km²',currency:'ルピー'},
  591:{name:'パナマ',flag:'🇵🇦',capital:'パナマシティ',continent:'北アメリカ',population:'440万',area:'75,417 km²',currency:'バルボア'},
  598:{name:'パプアニューギニア',flag:'🇵🇬',capital:'ポートモレスビー',continent:'オセアニア',population:'1000万',area:'462,840 km²',currency:'キナ'},
  604:{name:'ペルー',flag:'🇵🇪',capital:'リマ',continent:'南アメリカ',population:'3300万',area:'1,285,216 km²',currency:'ソル'},
  608:{name:'フィリピン',flag:'🇵🇭',capital:'マニラ',continent:'アジア',population:'1億1400万',area:'300,000 km²',currency:'ペソ'},
  616:{name:'ポーランド',flag:'🇵🇱',capital:'ワルシャワ',continent:'ヨーロッパ',population:'3800万',area:'312,696 km²',currency:'ズウォティ'},
  620:{name:'ポルトガル',flag:'🇵🇹',capital:'リスボン',continent:'ヨーロッパ',population:'1020万',area:'92,212 km²',currency:'ユーロ'},
  630:{name:'プエルトリコ',flag:'🇵🇷',capital:'サンファン',continent:'北アメリカ',population:'320万',area:'9,104 km²',currency:'米ドル'},
  642:{name:'ルーマニア',flag:'🇷🇴',capital:'ブカレスト',continent:'ヨーロッパ',population:'1900万',area:'238,397 km²',currency:'レウ'},
  643:{name:'ロシア',flag:'🇷🇺',capital:'モスクワ',continent:'ヨーロッパ/アジア',population:'1億4400万',area:'17,098,242 km²',currency:'ルーブル'},
  682:{name:'サウジアラビア',flag:'🇸🇦',capital:'リヤド',continent:'アジア',population:'3580万',area:'2,149,690 km²',currency:'リヤル'},
  686:{name:'セネガル',flag:'🇸🇳',capital:'ダカール',continent:'アフリカ',population:'1700万',area:'196,722 km²',currency:'CFAフラン'},
  706:{name:'ソマリア',flag:'🇸🇴',capital:'モガディシュ',continent:'アフリカ',population:'1700万',area:'637,657 km²',currency:'シリング'},
  710:{name:'南アフリカ',flag:'🇿🇦',capital:'プレトリア',continent:'アフリカ',population:'6000万',area:'1,219,090 km²',currency:'ランド'},
  724:{name:'スペイン',flag:'🇪🇸',capital:'マドリード',continent:'ヨーロッパ',population:'4750万',area:'505,990 km²',currency:'ユーロ'},
  729:{name:'スーダン',flag:'🇸🇩',capital:'ハルツーム',continent:'アフリカ',population:'4500万',area:'1,861,484 km²',currency:'ポンド'},
  752:{name:'スウェーデン',flag:'🇸🇪',capital:'ストックホルム',continent:'ヨーロッパ',population:'1040万',area:'450,295 km²',currency:'クローナ'},
  756:{name:'スイス',flag:'🇨🇭',capital:'ベルン',continent:'ヨーロッパ',population:'870万',area:'41,285 km²',currency:'フラン'},
  760:{name:'シリア',flag:'🇸🇾',capital:'ダマスカス',continent:'アジア',population:'2100万',area:'185,180 km²',currency:'ポンド'},
  764:{name:'タイ',flag:'🇹🇭',capital:'バンコク',continent:'アジア',population:'7200万',area:'513,120 km²',currency:'バーツ'},
  800:{name:'ウガンダ',flag:'🇺🇬',capital:'カンパラ',continent:'アフリカ',population:'4800万',area:'241,038 km²',currency:'シリング'},
  804:{name:'ウクライナ',flag:'🇺🇦',capital:'キーウ',continent:'ヨーロッパ',population:'4300万',area:'603,550 km²',currency:'フリヴニャ'},
  784:{name:'アラブ首長国連邦',flag:'🇦🇪',capital:'アブダビ',continent:'アジア',population:'1000万',area:'83,600 km²',currency:'ディルハム'},
  826:{name:'イギリス',flag:'🇬🇧',capital:'ロンドン',continent:'ヨーロッパ',population:'6700万',area:'242,495 km²',currency:'ポンド'},
  840:{name:'アメリカ合衆国',flag:'🇺🇸',capital:'ワシントンD.C.',continent:'北アメリカ',population:'3億3560万',area:'9,833,517 km²',currency:'ドル'},
  858:{name:'ウルグアイ',flag:'🇺🇾',capital:'モンテビデオ',continent:'南アメリカ',population:'360万',area:'176,215 km²',currency:'ペソ'},
  860:{name:'ウズベキスタン',flag:'🇺🇿',capital:'タシケント',continent:'アジア',population:'3600万',area:'448,978 km²',currency:'スム'},
  862:{name:'ベネズエラ',flag:'🇻🇪',capital:'カラカス',continent:'南アメリカ',population:'2800万',area:'916,445 km²',currency:'ボリバル'},
  704:{name:'ベトナム',flag:'🇻🇳',capital:'ハノイ',continent:'アジア',population:'9700万',area:'331,212 km²',currency:'ドン'},
  887:{name:'イエメン',flag:'🇾🇪',capital:'サナア',continent:'アジア',population:'3300万',area:'527,968 km²',currency:'リヤル'},
  894:{name:'ザンビア',flag:'🇿🇲',capital:'ルサカ',continent:'アフリカ',population:'1900万',area:'752,612 km²',currency:'クワチャ'},
  716:{name:'ジンバブエ',flag:'🇿🇼',capital:'ハラレ',continent:'アフリカ',population:'1600万',area:'390,757 km²',currency:'米ドル'},
  792:{name:'トルコ',flag:'🇹🇷',capital:'アンカラ',continent:'アジア/ヨーロッパ',population:'8500万',area:'783,562 km²',currency:'リラ'},
  788:{name:'チュニジア',flag:'🇹🇳',capital:'チュニス',continent:'アフリカ',population:'1200万',area:'163,610 km²',currency:'ディナール'},
  218:{name:'エクアドル',flag:'🇪🇨',capital:'キト',continent:'南アメリカ',population:'1800万',area:'283,561 km²',currency:'米ドル'},
  266:{name:'ガボン',flag:'🇬🇦',capital:'リーブルビル',continent:'アフリカ',population:'230万',area:'267,668 km²',currency:'CFAフラン'},
  466:{name:'マリ',flag:'🇲🇱',capital:'バマコ',continent:'アフリカ',population:'2200万',area:'1,240,192 km²',currency:'CFAフラン'},
  478:{name:'モーリタニア',flag:'🇲🇷',capital:'ヌアクショット',continent:'アフリカ',population:'460万',area:'1,030,700 km²',currency:'ウギア'},
  760:{name:'シリア',flag:'🇸🇾',capital:'ダマスカス',continent:'アジア',population:'2100万',area:'185,180 km²',currency:'ポンド'},
  144:{name:'スリランカ',flag:'🇱🇰',capital:'スリジャヤワルダナプラコッテ',continent:'アジア',population:'2200万',area:'65,610 km²',currency:'ルピー'},
  214:{name:'ドミニカ共和国',flag:'🇩🇴',capital:'サントドミンゴ',continent:'北アメリカ',population:'1100万',area:'48,670 km²',currency:'ペソ'},
};

// ── State ────────────────────────────────────────────
let st = {
  offsetX: 0, offsetY: 0,
  scale: 1,
  drag: false, dragX: 0, dragY: 0, dragOX: 0, dragOY: 0,
  moved: false,
  hovered: null,      // 国hover
  selected: null,     // 国selected
  hoveredBldg: null,  // 建築物hover index
  selectedBldg: null, // 建築物selected index
  theme: 'dark',
  geoFeatures: [],
  buildings: [],      // CSVから読み込んだ建築物データ
  stars: [],
  paths: new Map(),    // Path2Dキャッシュ (id -> Path2D)
  pathCacheKey: '',    // キャッシュ有効キー
  items: [],           // 直近の描画で得た表示要素（単独ピン／まとまり）
  hoverCluster: null,  // hoverしているまとまりのキー
};

// ── 外部(ui.js)とのフック ────────────────────────────
// ui.js がこれらを上書きして、検索・絞り込み・一覧・URL共有を担当する
const hooks = {
  mapLoaded() {},       // 地図(TopoJSON)の読み込み完了
  dataLoaded() {},      // CSV(建築物)の読み込み完了（再読込のたびに呼ばれる）
  ready() {},           // 地図とCSVが両方そろい、イントロ演出も終わった時（1回だけ）
  viewChanged() {},     // 地図の位置・拡大率が変わった
  selectionChanged() {},// 建築物の選択が変わった
};
let _mapReady = false, _dataReady = false, _readyFired = false;
function checkReady() {
  if (_mapReady && _dataReady && !_readyFired) { _readyFired = true; hooks.ready(); }
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// ── 用途カテゴリ（CSVの「用途」から自動分類。上から順に最初に一致したもの）──
// 色は暗い背景用(dark)と明るい背景用(light)。同じ key を複数行に書いてもよい。
const CATEGORIES = [
  { key:'heritage', label:'城・宮殿・遺跡・記念碑', dark:'#d4a373', light:'#a16207',
    re:/遺跡|遺構|古墳|墳墓|陵|墓|霊廟|城|宮殿|離宮|王宮|要塞|防衛|闘技場|水道橋|凱旋門|記念柱|記念碑|記念建造物|彫刻|彫像|石像|仏像|モニュメント|像|歴史都市|歴史地区|断崖|岩絵|岩窟都市|考古|貯水|井戸|給水|皇帝|都市$|伝承建造物|^門$/ },
  { key:'religion', label:'宗教建築', dark:'#fb923c', light:'#ea580c',
    re:/寺|神社|教会|聖堂|修道|僧院|モスク|神殿|礼拝|仏|祭祀|宗教|巡礼|バシリカ|石窟|(?<!講)堂$/ },
  { key:'museum', label:'美術館・博物館', dark:'#f472b6', light:'#db2777',
    re:/美術館|博物館|ギャラリー|展示|資料館|記念館|収蔵庫|スタジオ|インスタレーション|アート|博覧会/ },
  { key:'house', label:'住宅', dark:'#2dd4bf', light:'#0d9488',
    re:/集合住宅|団地|住宅群|共同住宅|社会住宅|学生住宅|アパート|レジデンス|複合住宅|集落|村/ },
  { key:'office', label:'オフィス・商業・宿泊', dark:'#60a5fa', light:'#2563eb',
    re:/ホテル|旅館|リゾート|超高層|複合高層|高層ビル|オフィス|事務所|本社|銀行|証券|商業|店舗|書店|宿泊|料亭|テーマパーク|観光|ビル/ },
  { key:'house', label:'住宅', dark:'#2dd4bf', light:'#0d9488',
    re:/住宅|邸|別荘|寮|ハウス|アトリエ|プロトタイプ/ },
  { key:'tower', label:'塔・ランドマーク', dark:'#fbbf24', light:'#d97706',
    re:/塔|タワー|展望|電波|通信|時計|鐘楼|ランドマーク|広告看板|天文観測/ },
  { key:'edu', label:'教育・研究', dark:'#22d3ee', light:'#0891b2',
    re:/大学|学校|校舎|キャンパス|講堂|教育|学生|カレッジ|研究|青少年/ },
  { key:'culture', label:'劇場・ホール・図書館', dark:'#a78bfa', light:'#7c3aed',
    re:/劇場|ホール|図書館|文化|コンサート|オペラ|音楽|映画|映像|イベント|コミュニティ|集会|労働者クラブ/ },
  { key:'public', label:'公共・交通・産業', dark:'#94a3b8', light:'#475569',
    re:/庁舎|役所|議事堂|裁判所|大使館|政府|駅|空港|ターミナル|スタジアム|体育館|スポーツ|消防|郵便|警察|国際機関|公共|行政|橋|交通|道の駅|工場|農業|発電|浄化|廃棄|放送局|福祉|霊園|地域施設|コンベンション|キャンプ|迎賓/ },
  { key:'garden', label:'庭園・公園・景観', dark:'#a3e635', light:'#65a30d',
    re:/庭園|公園|広場|景観|自然|植物園|噴水|景勝|温室|動物|緑化|山岳/ },
];
const CAT_OTHER = { key:'other', label:'その他', dark:'#cbd5e1', light:'#64748b' };
const CAT_BY_KEY = {};
for (const c of CATEGORIES) if (!CAT_BY_KEY[c.key]) CAT_BY_KEY[c.key] = c;
CAT_BY_KEY.other = CAT_OTHER;
const CAT_LIST = [...Object.values(CAT_BY_KEY)]; // 表示順（重複なし）
function categorize(usage) {
  const u = usage || '';
  for (const c of CATEGORIES) if (c.re.test(u)) return c.key;
  return 'other';
}

// 竣工年の文字列 → 数値（"7世紀末"→690, "紀元前4世紀頃"→-350, "315年"→315, 不明→null）
function parseYear(str) {
  const t = (str || '').normalize('NFKC');
  let m;
  if ((m = t.match(/紀元前\s*(\d+)\s*世紀/))) return -(+m[1] * 100 - 50);
  if ((m = t.match(/紀元前\s*(\d+)/))) return -(+m[1]);
  if ((m = t.match(/(\d+)\s*世紀\s*(初|初頭|前半)?\s*(半ば|中|中頃)?\s*(末|後半)?/))) {
    const base = (+m[1] - 1) * 100;
    if (m[2]) return base + 10;
    if (m[4]) return base + 90;
    return base + 50;
  }
  if ((m = t.match(/(\d{3,4})/))) return +m[1];
  return null;
}

// ── Resize ───────────────────────────────────────────
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  if (topCanvas) { topCanvas.width = canvas.width; topCanvas.height = canvas.height; }
  st.paths.clear();
  st.pathCacheKey = '';
  generateStars();
  render();
}
window.addEventListener('resize', resize);

// ── Stars ────────────────────────────────────────────
function generateStars() {
  st.stars = Array.from({length:180}, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.1 + 0.2,
    a: Math.random() * 0.6 + 0.1,
  }));
}

// ── Projection: Mercator (-180°〜+200° 表示) ─────────
// 地図のX軸は -180°〜+200° の380°分を画面幅にマッピング
const MAP_LNG_MIN = -180;
const MAP_LNG_MAX = 200;
const MAP_LNG_RANGE = MAP_LNG_MAX - MAP_LNG_MIN; // 380

function project(lng, lat) {
  const W = canvas.width, H = canvas.height;
  // X: -180°が左端、+200°が右端になるようスケール
  const base = mapBase();
  const totalW = base * (MAP_LNG_RANGE / 360); // 380/360 倍の幅
  // 中心経度 = (200 + (-180)) / 2 = 10°
  const centerLng = (MAP_LNG_MIN + MAP_LNG_MAX) / 2;
  const cx = W / 2 + st.offsetX;
  const cy = H / 2 + st.offsetY;
  const x = cx + ((lng - centerLng) / (MAP_LNG_RANGE / 2)) * (totalW / 2) * st.scale;
  const latr = Math.max(-1.484, Math.min(1.484, lat * Math.PI / 180));
  const merc = Math.log(Math.tan(Math.PI / 4 + latr / 2));
  const y = cy - merc * (base / (Math.PI * 2)) * st.scale;
  return [x, y];
}

function unproject(x, y) {
  const W = canvas.width, H = canvas.height;
  const base = mapBase();
  const totalW = base * (MAP_LNG_RANGE / 360);
  const centerLng = (MAP_LNG_MIN + MAP_LNG_MAX) / 2;
  const cx = W / 2 + st.offsetX;
  const cy = H / 2 + st.offsetY;
  const lng = centerLng + ((x - cx) / ((totalW / 2) * st.scale)) * (MAP_LNG_RANGE / 2);
  const merc = -(y - cy) / ((base / (Math.PI * 2)) * st.scale);
  const latr = 2 * Math.atan(Math.exp(merc)) - Math.PI / 2;
  return [lng, latr * 180 / Math.PI];
}

// ── フィーチャーのジオグラフィBBox（経度緯度ベース）を計算 ──
function computeGeoBBox(geometry) {
  let minLng=Infinity, maxLng=-Infinity, minLat=Infinity, maxLat=-Infinity;
  function scanRing(coords) {
    let prevLng = coords[0][0];
    for (const [rawLng, lat] of coords) {
      let lng = rawLng;
      while (lng - prevLng >  180) lng -= 360;
      while (lng - prevLng < -180) lng += 360;
      prevLng = lng;
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
  }
  if (geometry.type === 'Polygon') geometry.coordinates.forEach(scanRing);
  else if (geometry.type === 'MultiPolygon') geometry.coordinates.forEach(p => p.forEach(scanRing));
  // 表示範囲にシフト補正
  while (maxLng < MAP_LNG_MIN) { minLng += 360; maxLng += 360; }
  while (minLng > MAP_LNG_MAX) { minLng -= 360; maxLng -= 360; }
  return { minLng, maxLng, minLat, maxLat };
}

// ── 画面Viewport（ピクセル）とfeatureのgeoBBoxが交差するか ──
function isFeatureVisible(f) {
  if (!f.geoBBox) return true; // BBoxなし → 常に描画
  const W = canvas.width, H = canvas.height;
  const margin = 60;
  const { minLng, maxLng, minLat, maxLat } = f.geoBBox;
  const [x0, y0] = project(minLng, maxLat); // 左上
  const [x1, y1] = project(maxLng, minLat); // 右下
  return x1+margin > 0 && x0-margin < W && y1+margin > 0 && y0-margin < H;
}

// ── Path2Dキャッシュ付き取得（transform変化で自動一括無効化）──
function getPath(f) {
  // scale/offset が変わったら全キャッシュクリア
  const key = `${st.scale.toFixed(6)},${st.offsetX.toFixed(2)},${st.offsetY.toFixed(2)}`;
  if (key !== st.pathCacheKey) {
    st.paths.clear();
    st.pathCacheKey = key;
  }
  if (!st.paths.has(f.id)) {
    st.paths.set(f.id, buildPathAll(f.geometry));
  }
  return st.paths.get(f.id);
}

// ── Build Path2D for a GeoJSON geometry ──────────────
// 経度を連続空間に正規化して1枚だけ描画。
// -180°〜+200°の範囲に収まるよう、各リングの代表経度を基準にオフセットを選ぶ。
function buildPathAll(geometry) {
  const path = new Path2D();

  function ring(coords) {
    if (!coords.length) return;

    // 1) 隣接点間の経度差が±180°以内になるよう連続化
    const norm = [];
    let prevLng = coords[0][0];
    for (const [rawLng, lat] of coords) {
      let lng = rawLng;
      while (lng - prevLng >  180) lng -= 360;
      while (lng - prevLng < -180) lng += 360;
      norm.push([lng, lat]);
      prevLng = lng;
    }

    // 2) リングの平均経度を求め、表示範囲 (-180〜+200) の中心(10°)に
    //    最も近くなるようにリング全体を±360°シフト
    const avgLng = norm.reduce((s, p) => s + p[0], 0) / norm.length;
    let shift = 0;
    if (avgLng < MAP_LNG_MIN) shift = 360;
    else if (avgLng > MAP_LNG_MAX) shift = -360;

    // 3) 描画
    const pts = norm.map(([lng, lat]) => project(lng + shift, lat));
    path.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) path.lineTo(pts[i][0], pts[i][1]);
    path.closePath();
  }

  if (geometry.type === 'Polygon') {
    geometry.coordinates.forEach(ring);
  } else if (geometry.type === 'MultiPolygon') {
    geometry.coordinates.forEach(poly => poly.forEach(ring));
  }
  return path;
}

// ── Render ───────────────────────────────────────────
let _rafPending = false;
function render() {
  if (_rafPending) return;
  _rafPending = true;
  requestAnimationFrame(_doRender);
}
function _doRender() {
  _rafPending = false;
  const W = canvas.width, H = canvas.height;
  const dark = st.theme === 'dark';
  ctx.clearRect(0, 0, W, H);

  // Ocean
  const og = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.max(W,H)*0.8);
  if (dark) { og.addColorStop(0,'#0d1e38'); og.addColorStop(1,'#070d1c'); }
  else { og.addColorStop(0,'#c2d8f4'); og.addColorStop(1,'#aac4e8'); }
  ctx.fillStyle = og;
  ctx.fillRect(0, 0, W, H);

  // Stars (dark, low zoom)
  if (dark && st.scale < 2.5) {
    const a = Math.max(0, 1 - st.scale * 0.6);
    st.stars.forEach(s => {
      ctx.globalAlpha = s.a * a;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  // Grid
  drawGrid(dark);

  // Countries — viewport culling + Path2Dキャッシュ
  for (const f of st.geoFeatures) {
    if (!isFeatureVisible(f)) continue;
    drawFeature(f, dark);
  }

  // 都市マーカー非表示

  // 建築物マーカー描画（詳細地図レイヤーの上に出すため、別キャンバスへ）
  if (topCtx) {
    topCtx.clearRect(0, 0, W, H);
    ctx = topCtx; drawBuildings(dark); ctx = baseCtx;
  } else drawBuildings(dark);

  updateScaleBar();
  hooks.viewChanged();
}  // end _doRender

function drawGrid(dark) {
  ctx.save();
  ctx.strokeStyle = dark ? 'rgba(59,130,246,0.06)' : 'rgba(37,99,235,0.07)';
  ctx.lineWidth = 0.5;
  // 経線 -180°〜+200° を30°ごと
  for (let lng = -180; lng <= 200; lng += 30) {
    ctx.beginPath();
    for (let lat = -80; lat <= 80; lat += 4) {
      const [x,y] = project(lng, lat);
      lat === -80 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  // 緯線 -60°〜+60° を30°ごと（-180°〜+200°の範囲）
  for (let lat = -60; lat <= 60; lat += 30) {
    ctx.beginPath();
    for (let lng = -180; lng <= 200; lng += 4) {
      const [x,y] = project(lng, lat);
      lng === -180 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  // 赤道
  ctx.strokeStyle = dark ? 'rgba(59,130,246,0.2)' : 'rgba(37,99,235,0.22)';
  ctx.lineWidth = 0.8;
  ctx.setLineDash([6,5]);
  ctx.beginPath();
  for (let lng = -180; lng <= 200; lng += 4) {
    const [x,y] = project(lng, 0);
    lng === -180 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawFeature(f, dark) {
  const id = f.id;
  const hov = st.hovered === id;
  const sel = st.selected === id;

  const path = getPath(f);

  ctx.save();
  if (sel) {
    ctx.fillStyle = dark ? 'rgba(59,130,246,0.52)' : 'rgba(37,99,235,0.4)';
    ctx.shadowColor = dark ? 'rgba(59,130,246,0.7)' : 'rgba(37,99,235,0.5)';
    ctx.shadowBlur = 14;
  } else if (hov) {
    ctx.fillStyle = dark ? '#2a4a70' : '#9ab8d8';
  } else {
    ctx.fillStyle = dark ? '#1c3050' : '#b8cce4';
  }
  ctx.fill(path);

  ctx.shadowBlur = 0;
  ctx.strokeStyle = sel
    ? (dark ? 'rgba(96,165,250,0.9)' : 'rgba(37,99,235,0.9)')
    : (dark ? 'rgba(80,130,200,0.45)' : 'rgba(100,150,210,0.6)');
  ctx.lineWidth = sel ? 1.4 : 0.6;
  ctx.stroke(path);
  ctx.restore();

  // Label at high zoom
  if (st.scale > 3 && f.centroid) {
    const info = COUNTRY_INFO[id];
    const label = info ? info.name : '';
    if (!label) return;
    const [x, y] = project(f.centroid[0], f.centroid[1]);
    if (x < -50 || x > canvas.width+50 || y < -20 || y > canvas.height+20) return;
    ctx.save();
    const fs = Math.min(13, st.scale * 2.8);
    ctx.font = `600 ${fs}px Syne`;
    ctx.fillStyle = dark ? 'rgba(220,235,255,0.85)' : 'rgba(20,40,80,0.85)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // shadow for readability
    ctx.shadowColor = dark ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.8)';
    ctx.shadowBlur = 4;
    ctx.fillText(label, x, y);
    ctx.restore();
  }
}

// ── Cities ───────────────────────────────────────────
const CITIES = [
  {name:'東京',lat:35.68,lng:139.69},{name:'ニューヨーク',lat:40.71,lng:-74.01},
  {name:'ロンドン',lat:51.51,lng:-0.13},{name:'パリ',lat:48.85,lng:2.35},
  {name:'北京',lat:39.91,lng:116.39},{name:'上海',lat:31.23,lng:121.47},
  {name:'シドニー',lat:-33.87,lng:151.21},{name:'ドバイ',lat:25.2,lng:55.27},
  {name:'サンパウロ',lat:-23.55,lng:-46.63},{name:'ムンバイ',lat:19.08,lng:72.88},
  {name:'ラゴス',lat:6.52,lng:3.38},{name:'モスクワ',lat:55.75,lng:37.62},
  {name:'ソウル',lat:37.57,lng:126.98},{name:'カイロ',lat:30.06,lng:31.25},
  {name:'メキシコシティ',lat:19.43,lng:-99.13},{name:'バンコク',lat:13.76,lng:100.50},
  {name:'ジャカルタ',lat:-6.21,lng:106.85},{name:'ベルリン',lat:52.52,lng:13.40},
  {name:'シカゴ',lat:41.88,lng:-87.63},{name:'ロサンゼルス',lat:34.05,lng:-118.24},
];

function drawCities(dark) {
  CITIES.forEach(c => {
    const [x,y] = project(c.lng, c.lat);
    const W = canvas.width, H = canvas.height;
    if (x<-10||x>W+10||y<-10||y>H+10) return;
    const r = Math.min(4.5, 1.5 + st.scale * 0.5);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r+2.5, 0, Math.PI*2);
    ctx.strokeStyle = dark ? 'rgba(96,165,250,0.3)' : 'rgba(37,99,235,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI*2);
    ctx.fillStyle = dark ? '#60a5fa' : '#2563eb';
    ctx.shadowColor = dark ? 'rgba(96,165,250,0.8)' : 'rgba(37,99,235,0.5)';
    ctx.shadowBlur = 7;
    ctx.fill();
    if (st.scale > 3.5) {
      ctx.shadowBlur = 0;
      ctx.font = `bold ${Math.min(11, st.scale*2.5)}px Syne`;
      ctx.fillStyle = dark ? 'rgba(220,235,255,0.9)' : 'rgba(20,40,80,0.9)';
      ctx.shadowColor = dark ? 'rgba(0,0,0,0.9)' : 'rgba(255,255,255,0.9)';
      ctx.shadowBlur = 3;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.name, x+r+4, y);
    }
    ctx.restore();
  });
}

// ── 建築物マーカー描画（近いピンは「まとまり」に集約）──────
const MARKER_R = 7;    // ヒットテスト用半径（px）
const CLUSTER_R = 22;  // この距離(px)以内のピンを1つのまとまりにする

function pinColor(b, dark) {
  const c = CAT_BY_KEY[b.cat] || CAT_OTHER;
  return dark ? c.dark : c.light;
}
function clusterRadius(n) { return 11 + Math.min(9, Math.log2(n) * 2.2); }

// 画面内の建築物を、単独ピン(t:'b')とまとまり(t:'c')に分けて st.items に入れる
function buildItems() {
  const W = canvas.width, H = canvas.height, M = 40, R = CLUSTER_R, R2 = R * R;
  const cells = new Map(), clusters = [];
  st.items = [];
  const bs = st.buildings;
  for (let i = 0; i < bs.length; i++) {
    const b = bs[i];
    if (b.hidden) continue;
    const [x, y] = project(b.lng, b.lat);
    if (x < -M || x > W + M || y < -M || y > H + M) continue;
    // 選択中・ホバー中のピンは、まとまりに隠れないよう常に単独表示
    if (i === st.selectedBldg || i === st.hoveredBldg) { st.items.push({ t:'b', i, x, y }); continue; }
    const cx = Math.floor(x / R), cy = Math.floor(y / R);
    let hit = null;
    search: for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const arr = cells.get((cx + dx) + ',' + (cy + dy));
      if (!arr) continue;
      for (const c of arr) {
        const ex = c.ax - x, ey = c.ay - y;
        if (ex * ex + ey * ey <= R2) { hit = c; break search; }
      }
    }
    if (hit) { hit.m.push(i); hit.sx += x; hit.sy += y; }
    else {
      const c = { t:'c', ax:x, ay:y, sx:x, sy:y, m:[i] };
      clusters.push(c);
      const key = cx + ',' + cy;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(c);
    }
  }
  for (const c of clusters) {
    if (c.m.length === 1) st.items.push({ t:'b', i:c.m[0], x:c.ax, y:c.ay });
    else { c.x = c.sx / c.m.length; c.y = c.sy / c.m.length; st.items.push(c); }
  }
}

function drawBuildings(dark) {
  buildItems();
  // まとまり（先に描く）
  for (const it of st.items) {
    if (it.t !== 'c') continue;
    const r = clusterRadius(it.m.length), n = it.m.length;
    const hov = st.hoverCluster === it.m[0] + ':' + n;
    ctx.beginPath(); ctx.arc(it.x, it.y, r + (hov ? 7 : 4), 0, Math.PI * 2);
    ctx.fillStyle = dark ? 'rgba(251,191,36,0.16)' : 'rgba(217,119,6,0.16)'; ctx.fill();
    ctx.beginPath(); ctx.arc(it.x, it.y, r, 0, Math.PI * 2);
    ctx.fillStyle = dark ? '#0b1730' : '#fff7e6'; ctx.fill();
    ctx.lineWidth = hov ? 2.5 : 1.8;
    ctx.strokeStyle = dark ? '#fbbf24' : '#d97706'; ctx.stroke();
    ctx.font = `700 ${n > 99 ? 11 : 13}px "Space Mono", monospace`;
    ctx.fillStyle = dark ? '#fde68a' : '#92400e';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(n), it.x, it.y + 0.5);
  }
  // 単独ピン（選択・ホバー中を最後に＝最前面）
  const singles = st.items.filter(it => it.t === 'b')
    .sort((a, b) => (a.i === st.selectedBldg) - (b.i === st.selectedBldg) || (a.i === st.hoveredBldg) - (b.i === st.hoveredBldg));
  for (const it of singles) {
    const b = st.buildings[it.i], x = it.x, y = it.y;
    const hov = st.hoveredBldg === it.i, sel = st.selectedBldg === it.i;
    const col = pinColor(b, dark);
    ctx.save();
    if (sel || hov) {
      ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.strokeStyle = col; ctx.globalAlpha = sel ? 0.9 : 0.5; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.globalAlpha = 1;
    }
    const s = sel ? 9 : (hov ? 8 : 6);
    ctx.beginPath();
    ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath();
    if (b.approx) {
      // 座標が概算のピン: 塗りを薄くして輪郭だけ強く（位置が不確かなことを示す）
      ctx.globalAlpha = 0.38; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1;
      ctx.lineWidth = 1.6; ctx.strokeStyle = col; ctx.stroke();
    } else {
      ctx.fillStyle = col;
      ctx.shadowColor = col; ctx.shadowBlur = sel ? 14 : (hov ? 9 : 0);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fillStyle = dark ? '#0b1220' : '#fff'; ctx.fill();
    }
    if (st.scale > 5 || sel || hov) {
      ctx.font = `600 ${Math.max(10, Math.min(11, st.scale * 1.5))}px Syne, sans-serif`;
      ctx.fillStyle = dark ? 'rgba(241,245,249,0.95)' : 'rgba(30,41,59,0.95)';
      ctx.shadowColor = dark ? 'rgba(0,0,0,0.9)' : 'rgba(255,255,255,0.9)'; ctx.shadowBlur = 3;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(b.name, x + s + 5, y);
    }
    ctx.restore();
  }
}

// ── 建築物ヒットテスト（直近の描画結果を使う）──
function hitTestItem(mx, my) {
  for (let k = st.items.length - 1; k >= 0; k--) {
    const it = st.items[k];
    const d = Math.hypot(mx - it.x, my - it.y);
    if (it.t === 'b') { if (d <= MARKER_R + 4) return it; }
    else if (d <= clusterRadius(it.m.length) + 2) return it;
  }
  return null;
}
function updateScaleBar() {
  const base = mapBase();
  const totalW = base * (MAP_LNG_RANGE / 360);
  const degPerPx = MAP_LNG_RANGE / (totalW * st.scale);
  const latC = unproject(canvas.width / 2, canvas.height / 2)[1];
  const kmPerPx = degPerPx * 111.32 * Math.cos(latC * Math.PI / 180);
  const targets = [20000,10000,5000,2000,1000,500,200,100,50,20,10,5,2,1,0.5,0.2,0.1,0.05,0.02,0.01];
  const target = targets.find(k => k/kmPerPx < 200) || 0.01;
  const px = target / kmPerPx;
  document.getElementById('scalebar-line').style.width = Math.round(px)+'px';
  document.getElementById('scalebar-label').textContent = target>=1000 ? `${target/1000}千km` : target>=1 ? `${target}km` : `${Math.round(target*1000)}m`;
}

// ── Hit test ─────────────────────────────────────────
function hitTest(mx, my) {
  for (const f of st.geoFeatures) {
    if (!isFeatureVisible(f)) continue;
    const path = getPath(f);
    if (ctx.isPointInPath(path, mx, my)) return f.id;
  }
  return null;
}

// ── Mouse / Touch ────────────────────────────────────
canvas.addEventListener('mousedown', e => {
  _flyId++; hideClusterPop();
  st.drag = true; st.moved = false;
  st.dragX = e.clientX; st.dragY = e.clientY;
  st.dragOX = st.offsetX; st.dragOY = st.offsetY;
  document.body.classList.add('drag');
});

canvas.addEventListener('mousemove', e => {
  if (st.drag) {
    const dx = e.clientX - st.dragX, dy = e.clientY - st.dragY;
    if (Math.abs(dx)+Math.abs(dy) > 3) st.moved = true;
    st.offsetX = st.dragOX + dx;
    st.offsetY = st.dragOY + dy;
    render();
    return;
  }

  // 建築物マーカー（単独ピン／まとまり）を優先してhover判定
  const it = hitTestItem(e.clientX, e.clientY);
  const bi = it && it.t === 'b' ? it.i : null;
  const ck = it && it.t === 'c' ? it.m[0] + ':' + it.m.length : null;
  if (bi !== st.hoveredBldg || ck !== st.hoverCluster) { st.hoveredBldg = bi; st.hoverCluster = ck; render(); }

  if (it) {
    if (it.t === 'b') {
      const b = st.buildings[bi];
      showTip(`<b>${esc(b.name)}</b><span>${esc([b.place, b.year].filter(Boolean).join(' · '))}</span>`, e.clientX, e.clientY);
    } else {
      showTip(`<b>${it.m.length}件のまとまり</b><span>クリックで拡大</span>`, e.clientX, e.clientY);
    }
    canvas.style.cursor = 'pointer';
  } else {
    // 国hover
    const id = hitTest(e.clientX, e.clientY);
    if (id !== st.hovered) { st.hovered = id; render(); }
    hideTip();
    canvas.style.cursor = id ? 'pointer' : 'grab';
  }

  const [lng,lat] = unproject(e.clientX, e.clientY);
  document.getElementById('coords-display').textContent =
    `Lat: ${lat.toFixed(2)}°  Lng: ${lng.toFixed(2)}°`;
});

canvas.addEventListener('mouseup', e => {
  document.body.classList.remove('drag');
  if (!st.moved) {
    // 建築物クリック優先
    const it = hitTestItem(e.clientX, e.clientY);
    if (it && it.t === 'b') {
      selectBuilding(it.i);
    } else if (it && it.t === 'c') {
      zoomIntoCluster(it);
    } else {
      // 国クリック（パネルは出さず選択のみ）
      const id = hitTest(e.clientX, e.clientY);
      st.selected = id || null;
      // 建築パネルは閉じない（ユーザーが明示的に閉じるまで残す）
    }
    render();
  }
  st.drag = false; st.moved = false;
});

canvas.addEventListener('mouseleave', () => { hideTip(); if (st.hoveredBldg !== null || st.hoverCluster) { st.hoveredBldg = null; st.hoverCluster = null; render(); } });

canvas.addEventListener('wheel', e => {
  e.preventDefault(); _flyId++; hideClusterPop();
  zoomAt(e.deltaY < 0 ? 1.14 : 0.88, e.clientX, e.clientY);
}, { passive: false });

// Touch
// ピンチ状態を独立管理
let pinch = null; // { dist, cx, cy }

function getTouchCanvasPos(touch) {
  const r = canvas.getBoundingClientRect();
  const scaleX = canvas.width / r.width;
  const scaleY = canvas.height / r.height;
  return {
    x: (touch.clientX - r.left) * scaleX,
    y: (touch.clientY - r.top) * scaleY
  };
}

canvas.addEventListener('touchstart', e => {
  e.preventDefault(); _flyId++; hideClusterPop();
  if (e.touches.length >= 2) {
    // 2本指ピンチ開始：現在の中心点と距離を記録
    const p0 = getTouchCanvasPos(e.touches[0]);
    const p1 = getTouchCanvasPos(e.touches[1]);
    pinch = {
      dist: Math.hypot(p0.x-p1.x, p0.y-p1.y),
      cx: (p0.x+p1.x)/2,
      cy: (p0.y+p1.y)/2,
    };
    st.drag = false;
  } else {
    pinch = null;
    st.drag=true; st.moved=false;
    const p = getTouchCanvasPos(e.touches[0]);
    st.dragX=p.x; st.dragY=p.y;
    st.dragOX=st.offsetX; st.dragOY=st.offsetY;
  }
},{passive:false});

canvas.addEventListener('touchmove', e=>{
  e.preventDefault();
  if (e.touches.length >= 2 && pinch) {
    const p0 = getTouchCanvasPos(e.touches[0]);
    const p1 = getTouchCanvasPos(e.touches[1]);
    const newDist = Math.hypot(p0.x-p1.x, p0.y-p1.y);
    const newCx = (p0.x+p1.x)/2;
    const newCy = (p0.y+p1.y)/2;

    // スケール変化を旧ピンチ中心に対して適用
    if (pinch.dist > 0) {
      const f = newDist / pinch.dist;
      const prev = st.scale;
      st.scale = Math.max(0.4, Math.min(30000, st.scale * f));
      const r = st.scale / prev;
      st.offsetX = pinch.cx - canvas.width/2 + (st.offsetX - (pinch.cx - canvas.width/2)) * r;
      st.offsetY = pinch.cy - canvas.height/2 + (st.offsetY - (pinch.cy - canvas.height/2)) * r;
    }

    // 中心点の移動分をパンに反映
    st.offsetX += newCx - pinch.cx;
    st.offsetY += newCy - pinch.cy;

    // 次フレーム用に更新
    pinch.dist = newDist;
    pinch.cx = newCx;
    pinch.cy = newCy;

    document.getElementById('zoom-level').textContent = st.scale >= 10
      ? st.scale.toFixed(0)+'x'
      : st.scale.toFixed(1)+'x';
    maybeChangeResolution();
    render();
  } else if (e.touches.length === 1 && st.drag) {
    st.moved=true;
    const p = getTouchCanvasPos(e.touches[0]);
    st.offsetX=st.dragOX+p.x-st.dragX;
    st.offsetY=st.dragOY+p.y-st.dragY;
    render();
  }
},{passive:false});

canvas.addEventListener('touchend', e => {
  const wasTap = st.drag && !st.moved && !pinch && e.changedTouches.length === 1;
  if (e.touches.length < 2) pinch = null;
  if (e.touches.length === 0) st.drag = false;
  if (wasTap) {
    const p = getTouchCanvasPos(e.changedTouches[0]);
    const it = hitTestItem(p.x, p.y);
    if (it && it.t === 'b') selectBuilding(it.i);
    else if (it && it.t === 'c') zoomIntoCluster(it);
    render();
  }
},{passive:true});

// ── Zoom ─────────────────────────────────────────────
function zoomAt(f, cx, cy) {
  const prev = st.scale;
  st.scale = Math.max(0.4, Math.min(30000, st.scale * f));
  const r = st.scale / prev;
  st.offsetX = cx - canvas.width/2 + (st.offsetX-(cx-canvas.width/2))*r;
  st.offsetY = cy - canvas.height/2 + (st.offsetY-(cy-canvas.height/2))*r;
  document.getElementById('zoom-level').textContent = st.scale >= 10
    ? st.scale.toFixed(0)+'x'
    : st.scale.toFixed(1)+'x';
  // 解像度を必要に応じて切り替え（アップ・ダウン両対応）
  maybeChangeResolution();
  render();
}

function updateZoomLabel() {
  document.getElementById('zoom-level').textContent = st.scale >= 10 ? st.scale.toFixed(0)+'x' : st.scale.toFixed(1)+'x';
}

// 経緯度 ⇄ 「a空間」（scale=1・offset=0 のときの、画面中心からのpx座標）
function aOf(lng, lat) {
  const base = mapBase();
  const latr = Math.max(-1.484, Math.min(1.484, lat * Math.PI / 180));
  const merc = Math.log(Math.tan(Math.PI / 4 + latr / 2));
  return [(lng - 10) * base / 360, -merc * (base / (Math.PI * 2))];
}
function lngLatOfA(ax, ay) {
  const base = mapBase();
  const merc = -ay / ((base / (Math.PI * 2)));
  return [10 + ax * 360 / base, (2 * Math.atan(Math.exp(merc)) - Math.PI / 2) * 180 / Math.PI];
}

// パネル類に隠れていない「空き領域」（px）。ここの中心に目的地を持ってくる
function freeArea() {
  const W = window.innerWidth, H = window.innerHeight;
  const mobile = W <= 700;
  let l = 24, r = mobile ? 24 : 90, t = mobile ? 110 : 120, b = 60;
  for (const id of ['bldg-panel', 'list-panel']) {
    const el = document.getElementById(id);
    if (!el || el.classList.contains('hidden')) continue;
    const rc = el.getBoundingClientRect();
    if (!rc.width) continue;
    if (mobile) b = Math.max(b, H - rc.top + 12);
    else if (id === 'bldg-panel') r = Math.max(r, W - rc.left + 16);   // 詳細パネルは右側
    else l = Math.max(l, rc.right + 16);                                // 一覧は左側
  }
  return { l, r, t, b, W, H };
}

let _flyId = 0;
// 経緯度(lng,lat)を空き領域の中心へ、拡大率scaleで滑らかに移動
function flyTo(lng, lat, scale, opts = {}) {
  const dur = opts.dur == null ? 700 : opts.dur;
  const W = canvas.width, H = canvas.height;
  let Sx = W / 2, Sy = H / 2;
  if (opts.free !== false) {
    const fa = freeArea();
    Sx = (fa.l + (fa.W - fa.r)) / 2; Sy = (fa.t + (fa.H - fa.b)) / 2;
  }
  scale = Math.max(0.4, Math.min(30000, scale));
  const [ax1, ay1] = aOf(lng, lat);
  const s0 = st.scale, ox0 = st.offsetX, oy0 = st.offsetY;
  const ax0 = (Sx - (W / 2 + ox0)) / s0, ay0 = (Sy - (H / 2 + oy0)) / s0;
  const id = ++_flyId, t0 = performance.now();
  function step(now) {
    if (id !== _flyId) return;           // 操作や次の移動で中断
    const t = Math.min((now - t0) / dur, 1);
    const e = t < .5 ? 2*t*t : -1 + (4 - 2*t) * t;
    const sc = Math.exp(Math.log(s0) + (Math.log(scale) - Math.log(s0)) * e);
    st.scale = sc;
    st.offsetX = Sx - W / 2 - (ax0 + (ax1 - ax0) * e) * sc;
    st.offsetY = Sy - H / 2 - (ay0 + (ay1 - ay0) * e) * sc;
    updateZoomLabel(); _doRender();
    if (t < 1) requestAnimationFrame(step);
    else { maybeChangeResolution(); }
  }
  requestAnimationFrame(step);
}

// 複数地点がすべて入るように移動
function fitBounds(pts, opts = {}) {
  if (!pts.length) return;
  const fa = freeArea();
  const aw = fa.W - fa.l - fa.r, ah = fa.H - fa.t - fa.b;
  let x0 = 1e18, x1 = -1e18, y0 = 1e18, y1 = -1e18;
  for (const [lng, lat] of pts) {
    const [ax, ay] = aOf(lng, lat);
    x0 = Math.min(x0, ax); x1 = Math.max(x1, ax); y0 = Math.min(y0, ay); y1 = Math.max(y1, ay);
  }
  const sx = Math.max(x1 - x0, 1e-6), sy = Math.max(y1 - y0, 1e-6);
  let sc = Math.min(aw / sx, ah / sy) * 0.8;
  sc = Math.max(0.6, Math.min(opts.maxScale || focusScale(), sc));
  const [lng, lat] = lngLatOfA((x0 + x1) / 2, (y0 + y1) / 2);
  flyTo(lng, lat, sc, opts);
}

// アニメーションなしで視点を設定（URL復元用）
function setView(lng, lat, scale) {
  _flyId++;
  st.scale = Math.max(0.4, Math.min(30000, scale));
  const [ax, ay] = aOf(lng, lat);
  st.offsetX = -ax * st.scale; st.offsetY = -ay * st.scale;
  updateZoomLabel(); maybeChangeResolution(); render();
}
function viewCenter() {
  const [lng, lat] = unproject(canvas.width / 2, canvas.height / 2);
  return { lng, lat, scale: st.scale };
}

// ── 建築物の選択・まとまりの展開 ───────────────────
// 建築物にフォーカスしたときの拡大率。詳細地図が使えるときは街区が見える深さまで寄る
function focusScale() {
  return (window.DETAIL && window.DETAIL.ok) ? 512 * Math.pow(2, 14.2) / mapBase() : 80;
}
function selectBuilding(i, opts = {}) {
  st.selectedBldg = i;
  showBldgPanel(i);
  const b = st.buildings[i];
  if (opts.fly) flyTo(b.lng, b.lat, Math.max(st.scale, focusScale()));
  hooks.selectionChanged();
  render();
}
function zoomIntoCluster(it) {
  const pts = it.m.map(i => [st.buildings[i].lng, st.buildings[i].lat]);
  const lngs = pts.map(p => p[0]), lats = pts.map(p => p[1]);
  const spread = Math.max(Math.max(...lngs) - Math.min(...lngs), Math.max(...lats) - Math.min(...lats));
  if (spread < 0.0006) showClusterPop(it);        // ほぼ同じ位置 → 一覧から選ぶ
  else fitBounds(pts, { maxScale: 4000 });
}
let _pop = null;
function hideClusterPop() { if (_pop) { _pop.remove(); _pop = null; } }
function showClusterPop(it) {
  hideClusterPop();
  const el = document.createElement('div');
  el.id = 'cluster-pop';
  el.innerHTML = `<div class="cp-head">この位置の建築物（${it.m.length}件）</div>` +
    it.m.slice(0, 30).map(i => {
      const b = st.buildings[i];
      return `<button class="cp-row" data-i="${i}"><span class="ldot" style="background:${pinColor(b, st.theme === 'dark')}"></span>${esc(b.name)}</button>`;
    }).join('');
  document.getElementById('ui-overlay').appendChild(el);
  const x = Math.min(window.innerWidth - 270, Math.max(8, it.x + 18));
  const y = Math.min(window.innerHeight - el.offsetHeight - 8, Math.max(8, it.y - 20));
  el.style.left = x + 'px'; el.style.top = y + 'px';
  el.addEventListener('click', e => {
    const btn = e.target.closest('.cp-row'); if (!btn) return;
    hideClusterPop(); selectBuilding(+btn.dataset.i, { fly: true });
  });
  _pop = el;
}

function getCentroid(f) {
  if (!f) return [0,0];
  if (f.centroid) return f.centroid;
  return [0,0];
}

// ── Tooltip ──────────────────────────────────────────
const tip = document.getElementById('tooltip');
function showTip(html,x,y) {
  tip.innerHTML = html;
  tip.style.left=(x+14)+'px';
  tip.style.top=(y-8)+'px';
  tip.classList.add('on');
}
function hideTip() { tip.classList.remove('on'); }

// ── 建築物情報パネル ──────────────────────────────────
function googleMapsSearchUrl(b) {
  // 検索語: CSV「検索名」列(9列目) > 名前内の英字表記 > 日本語名。さらに場所を付加
  const cleanName = b.name.replace(/[（(].*?[）)]/g, ' ').replace(/\s+/g, ' ').trim();
  const enName = (b.name.match(/[（(]([A-Za-z0-9 .'&\-]+)[）)]/) || [])[1];
  const place = (b.place || '').replace(/[（）()]/g, ' ').replace(/\s+/g, ' ').trim();
  const q = encodeURIComponent([b.searchName || enName || cleanName, place].filter(Boolean).join(' '));
  // /search/<語>/@緯度,経度,ズーム : 検索結果を座標付近に限定する（位置指定なしだと現在地=日本の店舗が優先される）
  return `https://www.google.com/maps/search/${q}/@${b.lat},${b.lng},16z?hl=ja`;
}
function googleEarthUrl(b) {
  const cleanName = b.name.replace(/[（(].*?[）)]/g, ' ').replace(/\s+/g, ' ').trim();
  const enName = (b.name.match(/[（(]([A-Za-z0-9 .'&\-]+)[）)]/) || [])[1];
  const q = encodeURIComponent(b.searchName || enName || cleanName);
  return `https://earth.google.com/web/search/${q}/@${b.lat},${b.lng},0a,800d,35y,0h,45t,0r`;
}
function showBldgPanel(i) {
  const b = st.buildings[i];
  const cat = CAT_BY_KEY[b.cat] || CAT_OTHER;
  const catEl = document.getElementById('bldg-cat');
  catEl.textContent = cat.label;
  catEl.style.setProperty('--cat', st.theme === 'dark' ? cat.dark : cat.light);
  document.getElementById('bldg-no').textContent = `No. ${b.no}`;
  document.getElementById('bldg-name').textContent = b.name;
  document.getElementById('bldg-usage').textContent = b.usage || '—';
  document.getElementById('bldg-year').textContent = b.year || '—';
  document.getElementById('bldg-designer').textContent = b.designer || '—';
  document.getElementById('bldg-place').textContent = b.place || '—';
  document.getElementById('bldg-coords').textContent =
    `${b.lat.toFixed(5)}°, ${b.lng.toFixed(5)}°` + (b.memo ? `  · ${b.memo}` : '');
  const note = document.getElementById('bldg-note');
  const notes = [];
  if (b.approx) notes.push('座標は概算です。位置がずれている可能性があります。');
  if (b.coordWarn) notes.push(b.coordWarn);
  note.innerHTML = notes.map(t => `<div>⚠ ${esc(t)}</div>`).join('');
  note.style.display = notes.length ? 'block' : 'none';
  // Google Maps リンク（名前検索 + 座標確認）
  const gmapEl = document.getElementById('bldg-gmap');
  gmapEl.href = googleMapsSearchUrl(b);
  gmapEl.style.display = 'flex';
  // Google Earth（Web版）: 名前で検索しつつ、座標の位置にカメラを置く（検索に失敗しても座標付近が開く）
  const earthEl = document.getElementById('bldg-earth');
  earthEl.href = googleEarthUrl(b);
  const gcoordEl = document.getElementById('bldg-gmap-coord');
  gcoordEl.href = `https://www.google.com/maps/search/?api=1&query=${b.lat},${b.lng}`;
  gcoordEl.style.display = 'flex';
  // 画像（読み込み失敗・空欄なら枠ごと隠す）
  const img = document.getElementById('bldg-image');
  const wrap = document.getElementById('bldg-image-wrap');
  img.onerror = () => { wrap.style.display = 'none'; };
  img.onload = () => { wrap.style.display = 'block'; };
  if (b.image) {
    img.referrerPolicy = 'no-referrer';   // 参照元で弾く画像サイト対策
    img.alt = b.name;
    img.src = b.image;
    wrap.style.display = 'block';
  } else {
    wrap.style.display = 'none';
    img.removeAttribute('src');
  }
  document.getElementById('bldg-panel').classList.remove('hidden');
}
function hideBldgPanel() {
  document.getElementById('bldg-panel').classList.add('hidden');
  const had = st.selectedBldg !== null;
  st.selectedBldg = null;
  if (had) hooks.selectionChanged();
}
document.getElementById('bldg-close').addEventListener('click', () => {
  hideBldgPanel(); render();
});

// ── Controls ─────────────────────────────────────────
document.getElementById('btn-zoom-in').addEventListener('click',()=>zoomAt(1.3,canvas.width/2,canvas.height/2));
document.getElementById('btn-zoom-out').addEventListener('click',()=>zoomAt(0.77,canvas.width/2,canvas.height/2));
document.getElementById('btn-reset').addEventListener('click',()=>{
  flyTo(10, 0, 1, { free: false });
});
document.getElementById('btn-theme-dark').addEventListener('click',()=>{
  st.theme='dark'; document.documentElement.removeAttribute('data-theme');
  document.getElementById('btn-theme-dark').classList.add('active');
  document.getElementById('btn-theme-light').classList.remove('active');
  render();
});
document.getElementById('btn-theme-light').addEventListener('click',()=>{
  st.theme='light'; document.documentElement.setAttribute('data-theme','light');
  document.getElementById('btn-theme-light').classList.add('active');
  document.getElementById('btn-theme-dark').classList.remove('active');
  render();
});

// ── キーボード ───────────────────────────────────────
// ※ 検索・絞り込み・一覧は ui.js が担当
document.addEventListener('keydown', e => {
  const typing = /^(INPUT|SELECT|TEXTAREA)$/.test((e.target.tagName || ''));
  if (e.key === 'Escape' && !typing) { hideClusterPop(); if (st.selectedBldg !== null) { hideBldgPanel(); render(); } }
  if (typing) return;
  if (e.key === '+' || e.key === '=') zoomAt(1.2, canvas.width/2, canvas.height/2);
  if (e.key === '-') zoomAt(0.83, canvas.width/2, canvas.height/2);
});

// ── Compute polygon centroid ─────────────────────────
function computeCentroid(geometry) {
  let lngSum=0, latSum=0, count=0;
  function processRing(coords) {
    for (const [lng,lat] of coords) { lngSum+=lng; latSum+=lat; count++; }
  }
  if (geometry.type==='Polygon') geometry.coordinates.forEach(processRing);
  else if (geometry.type==='MultiPolygon') geometry.coordinates.forEach(p=>p.forEach(processRing));
  return count ? [lngSum/count, latSum/count] : [0,0];
}

// ── 段階的解像度切り替え ──────────────────────────────
//  段階  データ      間引きstep  切替ズーム
//   0    110m        —          ×1〜
//   1    10m         16         ×4〜
//   2    10m          8         ×10〜
//   3    10m          4         ×25〜
//   4    10m          2         ×60〜
//   5    10m          1(フル)   ×150〜

const RES_LEVELS = [
  { threshold:    0, step:  0 },  // 0: 110m (×1〜5)
  { threshold:    6, step: 16 },  // 1: 10m/16 (×6〜14)
  { threshold:   15, step:  8 },  // 2: 10m/8  (×15〜39)
  { threshold:   40, step:  4 },  // 3: 10m/4  (×40〜99)
  { threshold:  100, step:  2 },  // 4: 10m/2  (×100〜249)
  { threshold:  250, step:  1 },  // 5: 10mフル(×250〜30000)
];

let resLevel = 0;
let resLoading = false;
let hiRawTopo = null;
let loRawTopo = null;

function simplifyCoords(coords, step) {
  const out = [];
  for (let i = 0; i < coords.length; i++) {
    if (i === 0 || i === coords.length - 1 || i % step === 0) out.push(coords[i]);
  }
  return out;
}
function simplifyGeometry(geometry, step) {
  if (step <= 1) return geometry; // step=1はそのまま
  if (geometry.type === 'Polygon') {
    return { type: 'Polygon', coordinates: geometry.coordinates.map(r => simplifyCoords(r, step)) };
  } else if (geometry.type === 'MultiPolygon') {
    return { type: 'MultiPolygon', coordinates: geometry.coordinates.map(p => p.map(r => simplifyCoords(r, step))) };
  }
  return geometry;
}

function visibleIds() {
  const W = canvas.width, H = canvas.height;
  const ids = new Set();
  for (const f of st.geoFeatures) {
    if (!f.centroid) continue;
    const [x, y] = project(f.centroid[0], f.centroid[1]);
    if (x > -W && x < W*2 && y > -H && y < H*2) ids.add(f.id);
  }
  return ids;
}

function applyFeaturesGradually(newFeatureMap, targetLevel) {
  const ids = [...newFeatureMap.keys()];
  let idx = 0;

  function processChunk(deadline) {
    while (idx < ids.length) {
      if (deadline && deadline.timeRemaining && deadline.timeRemaining() < 3) break;
      const id = ids[idx++];
      const fi = st.geoFeatures.findIndex(f => f.id === id);
      if (fi !== -1) { st.geoFeatures[fi] = newFeatureMap.get(id); st.paths.delete(id); }
    }
    render();
    if (idx < ids.length) {
      if (typeof requestIdleCallback !== 'undefined') {
        requestIdleCallback(processChunk, { timeout: 200 });
      } else {
        setTimeout(() => processChunk(null), 32);
      }
    } else {
      resLevel = targetLevel;
      resLoading = false;
      // 切り替え後さらに必要な段階があれば続けてアップ/ダウン
      setTimeout(maybeChangeResolution, 100);
    }
  }

  if (typeof requestIdleCallback !== 'undefined') {
    requestIdleCallback(processChunk, { timeout: 200 });
  } else {
    setTimeout(() => processChunk(null), 32);
  }
}

function neededResLevel() {
  let level = 0;
  for (let i = RES_LEVELS.length - 1; i >= 0; i--) {
    if (st.scale >= RES_LEVELS[i].threshold) { level = i; break; }
  }
  return level;
}

function maybeChangeResolution() {
  const needed = neededResLevel();
  if (needed === resLevel || resLoading) return;

  if (needed > resLevel && window.DETAIL && window.DETAIL.live) return;  // 詳細地図が国境も描くので10mは不要
  resLoading = true;

  if (needed > resLevel) {
    // アップグレード: 10mデータを使う
    if (hiRawTopo) { applyResLevel(hiRawTopo, needed); return; }
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-10m.json')
      .then(r => r.json())
      .then(topo => { hiRawTopo = topo; applyResLevel(topo, needed); })
      .catch(() => { resLoading = false; });
  } else {
    // ダウングレード
    if (needed === 0) {
      // 段階0: 110mへ戻す
      if (loRawTopo) { applyResLevel(loRawTopo, 0); return; }
      fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
        .then(r => r.json())
        .then(topo => { loRawTopo = topo; applyResLevel(topo, 0); })
        .catch(() => { resLoading = false; });
    } else {
      // 段階1〜4: 10mを間引いて生成
      if (hiRawTopo) { applyResLevel(hiRawTopo, needed); }
      else { resLoading = false; }
    }
  }
}

// 指定段階のジオメトリを画面内優先・idle順次で適用
function applyResLevel(topo, targetLevel) {
  const geojson = topojson.feature(topo, topo.objects.countries);
  const step = RES_LEVELS[targetLevel].step;
  const visIds = visibleIds();
  const priorityMap = new Map();
  const restMap = new Map();

  for (const f of geojson.features) {
    const id = +f.id;
    const geo = (step <= 1) ? f.geometry : simplifyGeometry(f.geometry, step);
    const entry = { id, geometry: geo, centroid: computeCentroid(geo), geoBBox: computeGeoBBox(geo) };
    if (visIds.has(id)) priorityMap.set(id, entry);
    else restMap.set(id, entry);
  }

  // 画面内を即時適用（キャッシュも個別削除）
  for (const [id, entry] of priorityMap) {
    const fi = st.geoFeatures.findIndex(f => f.id === id);
    if (fi !== -1) { st.geoFeatures[fi] = entry; st.paths.delete(id); }
  }
  render();

  if (restMap.size > 0) {
    applyFeaturesGradually(restMap, targetLevel);
  } else {
    resLevel = targetLevel;
    resLoading = false;
    setTimeout(maybeChangeResolution, 100);
  }
}

// ── CSV読み込み（建築物データ）───────────────────────
async function loadCSV() {
  let text;
  try {
    const res = await fetch('data.csv');
    if (!res.ok) {
      console.warn('data.csv fetch failed:', res.status, '— 左下のボタンから手動で読み込んでください');
      return;
    }
    text = await res.text();
  } catch(e) {
    console.warn('data.csv fetch error（file://環境では左下ボタンを使用）:', e.message);
    return;
  }
  parseCSVText(text);
}

// CSVパーサー（タブ・コンマ両対応、ダブルクォート対応）
function parseCSVLine(line) {
  // タブが含まれていればタブ区切り、なければコンマ区切り
  const delimiter = line.includes('\t') ? '\t' : ',';
  const result = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if (c === delimiter && !inQ) {
      result.push(cur.trim()); cur = '';
    } else {
      cur += c;
    }
  }
  result.push(cur.trim());
  return result;
}

// ── Load TopoJSON ────────────────────────────────────
async function loadMap() {
  const URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';
  let topo;
  try {
    const res = await fetch(URL);
    if (!res.ok) throw new Error('fetch failed');
    topo = await res.json();
  } catch(e) {
    document.querySelector('.load-text').textContent = 'データ読み込み失敗。オンライン環境で開いてください。';
    return;
  }

  // Convert TopoJSON → GeoJSON features
  loRawTopo = topo; // ダウングレード用にキャッシュ
  const geojson = topojson.feature(topo, topo.objects.countries);
  st.geoFeatures = geojson.features.map(f => ({
    id: +f.id,
    geometry: f.geometry,
    centroid: computeCentroid(f.geometry),
  }));

  // Hide loader
  const loader = document.getElementById('loading');
  loader.classList.add('done');
  hooks.mapLoaded();

  // Init canvas
  resize();

  // Intro zoom animation
  const ts = st.scale = 0.5;
  const t0 = performance.now();
  function intro(now) {
    const t = Math.min((now-t0)/1100,1);
    const e = 1-Math.pow(1-t,3);
    st.scale = 0.5 + (1-0.5)*e;
    _doRender();
    if (t<1) requestAnimationFrame(intro);
    else { _mapReady = true; checkReady(); }
  }
  requestAnimationFrame(intro);
}

loadMap();
loadCSV();

// ── ファイル選択からのCSV読み込み（file://環境用）───
document.getElementById('csv-file-input').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    parseCSVText(ev.target.result);
  };
  reader.readAsText(file, 'UTF-8');
});

function parseCSVText(text) {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim().split('\n');
  console.log(`CSV読込: ${lines.length} 行（ヘッダー含む）`);
  const buildings = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const cols = parseCSVLine(line);
    const latLngRaw = (cols[6] || '').replace(/"/g, '').trim();
    const parts = latLngRaw.split(',').map(s => parseFloat(s.trim()));
    const lat = parts[0], lng = parts[1];
    if (!cols[1] || isNaN(lat) || isNaN(lng)) continue;
    buildings.push({
      _idx: buildings.length,
      no: (cols[0]||'').trim(), name: (cols[1]||'').trim(),
      usage: (cols[2]||'').trim(), year: (cols[3]||'').trim(),
      designer: (cols[4]||'').trim(), place: (cols[5]||'').trim(),
      lat, lng, image: (cols[7]||'').trim(),
      searchName: (cols[8]||'').trim(),   // 9列目: Googleマップ検索・建物検索用の英語名など
      memo: (cols[9]||'').trim(),         // 10列目: 座標メモ（「概算」を含むと概算ピン表示）
      hidden: false,
    });
    const nb = buildings[buildings.length - 1];
    nb.cat = categorize(nb.usage);
    nb.yearNum = parseYear(nb.year);
    nb.approx = /概算|要確認|仮置き/.test(nb.memo);
  }
  console.log(`建築物: ${buildings.length} 件`);
  st.buildings = buildings;
  st.selectedBldg = null; st.hoveredBldg = null;
  document.getElementById('bldg-panel').classList.add('hidden');
  // ラベル更新
  document.getElementById('csv-label').childNodes[1].textContent = ` ${buildings.length}件読込済`;
  _dataReady = true;
  hooks.dataLoaded();
  render();
  checkReady();
}
