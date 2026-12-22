// The observatory's words in English and Japanese (#102). The story keeps its own lines in story.mjs; this
// dictionary covers the observatory around it. A key with no Japanese entry falls back to English, and the
// element is marked lang="en" so a Japanese page never announces English text as Japanese.

/** @typedef {'en' | 'ja'} Lang */

/** @type {Record<Lang, Record<string, string>>} */
export const OBS = {
  en: {
    eyebrow: 'A SPACETIME OBSERVATORY',
    about: 'How it works',
    mute: 'Mute music',
    play: 'Play music',
    trip: '01 / THE TRIP',
    beyond: '02 / BEYOND THE ROCKET',
    window: '03 / THE VIEW FROM THE WINDOW',
    notes: 'FIELD NOTES',
    // C2 (#112): the two clocks and the engine's secondary controls, shared by the flight and the story.
    vela: 'Vela',
    velaRole: 'rides the rocket',
    shipClock: 'ship clock τ',
    oren: 'Oren',
    orenRole: 'stays on Earth',
    earthClock: 'Earth clock t',
    yr: 'yr',
    pause: 'Pause',
    resume: 'Resume',
    home: 'Back to Earth',
    // C5 (#115): the view from the window, its legends, readouts and controls, and the words it draws.
    skyTitle: 'Look out at near light speed.',
    skyIntro:
      "The ship moves at β = v / c past stars that are at rest. Light from each star reaches the moving ship from further ahead (aberration), shifted in frequency by the Doppler factor D, and the stars crowd toward the direction of motion: half of all of them sit inside a cone of half-angle arccos β. The same C, compiled to WebAssembly, computes every star's direction, D, black-body colour and visible-band brightness; JavaScript only draws the dots.",
    skyPanel: 'The sky at rest and on board',
    skyWhole: 'WHOLE SKY',
    skyHead: 'centre: ahead · rim: behind',
    skyView:
      'Two discs showing the whole sky: on the left at rest, on the right from the moving ship. The centre of each disc is the direction of motion, the rim is straight behind, rings are every 30 degrees. Each dot is a catalogue star, coloured as a black body and sized by its visible-band brightness; the dashed yellow ring holds half of all stars.',
    skyDots: 'Dots are computed star positions, not a picture',
    skyLegend: 'Legend of the sky',
    skyRings: 'rings every 30° from the direction of motion',
    skyHalf: 'half of all stars inside arccos β (dashed)',
    skyDotKey: 'dot colour: black body at D·T · dot size: visible-band flux',
    skyCurves:
      'Left: the angle on board against the angle at rest (yellow), with no change dashed. Right, on a log scale against the angle on board: the Doppler factor D (orange), the number of stars per solid angle D squared (pink) and the visible-band flux of a 5800 K star (dashed blue).',
    skyCurveLegend: 'Legend of the curves',
    skyCurveAngle: 'θ′ against θ',
    skyCurveD: 'Doppler factor D',
    skyCurveD2: 'stars per solid angle D²',
    skyCurveBand: 'visible flux of a 5800 K star',
    skyReadouts: 'Sky readouts',
    skyGamma: 'LORENTZ γ',
    skyCone: 'HALF OF THE STARS INSIDE',
    skyAhead: 'STARS AHEAD · EXPECTED',
    skyDoppler: 'D AHEAD · BEHIND',
    skySunPre: 'A 5800 K star dead ahead looks like ',
    skySunPost: ' as bright in the visible band.',
    skyControls: 'Sky controls',
    skySpeedEyebrow: "THE SHIP'S SPEED",
    skySpeedTitle1: 'Speed up,',
    skySpeedTitle2: 'watch the sky move.',
    skySpeed: 'Speed β = v / c',
    skyPresets: 'Preset speeds',
    skyWatch: 'OR WATCH',
    skySweep: 'Sweep 0 → 0.99 c',
    skySweepStop: 'Stop the sweep',
    skyNote: 'Stars at rest; the ship moves to the right of the page, toward the centre of each disc.',
    skyOnBoard: 'ON BOARD AT β = {beta}',
    skyAtRest: 'AT REST (β = 0)',
    skyAxisRest: 'angle at rest θ [°]',
    skyAxisShip: 'angle on board θ′ [°]',
    skyAxisRatio: 'ratio to at rest (log)',
    skyStatusRest: 'At rest: the sky as it is',
    skyStatus: 'β = {beta}: {ahead} of {stars} stars ahead of the ship',
    skyNote05:
      'At 0.5 c a star square to the motion is seen 60° from the front, blue-shifted by γ = 1.155. Ahead, light arrives 1.73 times bluer.',
    skyNote09:
      'At 0.9 c half of all stars crowd into a cone of 25.8° round the direction of motion. Ahead they are 4.36 times bluer; behind, 4.36 times redder.',
    skyNote099:
      'At 0.99 c half of all stars sit inside 8.1°. Straight ahead D = 14.1: a 5800 K star glows at 82,000 K. Its visible brightness is past its peak (×3.5 near D = 3.2) and falling, because most of its light is now ultraviolet.',
    skyNoteAny:
      'γ = {gamma}: half of all stars are seen within {cone}° of the direction of motion; straight ahead light is {ahead} times bluer, straight behind {behind} times redder.',
  },
  ja: {
    eyebrow: '時空の観測所',
    about: 'しくみ',
    mute: '音楽を消す',
    play: '音楽を流す',
    trip: '01 / 旅',
    beyond: '02 / ロケットの先へ',
    window: '03 / 窓からの眺め',
    notes: '観測メモ',
    vela: 'ヴェラ',
    velaRole: 'ロケットに乗る',
    shipClock: '船の時計 τ',
    oren: 'オレン',
    orenRole: '地球に残る',
    earthClock: '地球の時計 t',
    yr: '年',
    pause: '一時停止',
    resume: '再開',
    home: '地球に戻る',
    skyTitle: '光速に近い速さで外を見る。',
    skyIntro:
      '船は止まっている星々のあいだを β = v / c で進む。動く船には、どの星の光も止まっている時より前の方から届き(光行差)、周波数はドップラー因子 D だけずれ、星は進む向きへ集まる。全ての星の半分が、半頂角 arccos β の円錐の中に入る。WebAssembly にした同じ C が、星ごとの向き・D・黒体の色・可視域の明るさを計算し、JavaScript は点を描くだけ。',
    skyPanel: '止まっている時と船の上から見た空',
    skyWhole: '全天',
    skyHead: '中心: 前方 · 縁: 真後ろ',
    skyView:
      '全天を示す 2 つの円。左は止まっている時、右は動く船から。どちらの円も中心が進む向き、縁が真後ろで、輪は 30 度ごと。点はカタログの星で、色は黒体、大きさは可視域の明るさ。黄色の破線の輪の中に全ての星の半分が入る。',
    skyDots: '点は計算した星の位置で、絵ではない',
    skyLegend: '全天の凡例',
    skyRings: '進む向きから 30° ごとの輪',
    skyHalf: '全ての星の半分が arccos β の内側(破線)',
    skyDotKey: '点の色: D·T の黒体 · 点の大きさ: 可視域の流束',
    skyCurves:
      '左: 船の上の角度と止まっている時の角度(黄)、変わらない場合は破線。右: 船の上の角度に対する対数の目盛で、ドップラー因子 D(橙)、立体角あたりの星の数 D²(桃)、5800 K の星の可視域の流束(青の破線)。',
    skyCurveLegend: '曲線の凡例',
    skyCurveAngle: 'θ に対する θ′',
    skyCurveD: 'ドップラー因子 D',
    skyCurveD2: '立体角あたりの星の数 D²',
    skyCurveBand: '5800 K の星の可視域の流束',
    skyReadouts: '窓の眺めの計器',
    skyGamma: 'ローレンツ因子 γ',
    skyCone: '星の半分が入る角',
    skyAhead: '前方の星 · 期待値',
    skyDoppler: '前方 · 後方の D',
    skySunPre: '真正面の 5800 K の星は ',
    skySunPost: ' に見える(色温度 · 可視域の明るさ)。',
    skyControls: '窓の眺めの操作',
    skySpeedEyebrow: '船の速さ',
    skySpeedTitle1: '速さを上げて、',
    skySpeedTitle2: '空の動きを見る。',
    skySpeed: '速さ β = v / c',
    skyPresets: '決まった速さ',
    skyWatch: 'または見る',
    skySweep: '0 → 0.99 c まで通しで見る',
    skySweepStop: '通しを止める',
    skyNote: '星は止まっていて、船は頁の右へ、どちらの円でも中心へ向かって進む。',
    skyOnBoard: '船の上 β = {beta}',
    skyAtRest: '止まっている時(β = 0)',
    skyAxisRest: '止まっている時の角度 θ [°]',
    skyAxisShip: '船の上の角度 θ′ [°]',
    skyAxisRatio: '止まっている時との比(対数)',
    skyStatusRest: '止まっている: ありのままの空',
    skyStatus: 'β = {beta}: {stars} 個のうち {ahead} 個の星が船の前方',
    skyNote05:
      '0.5 c では、進む向きに直角の星が前から 60° に見え、γ = 1.155 だけ青い方へずれる。前方の光は 1.73 倍青く届く。',
    skyNote09:
      '0.9 c では、全ての星の半分が進む向きのまわり 25.8° の円錐に集まる。前方は 4.36 倍青く、後方は 4.36 倍赤い。',
    skyNote099:
      '0.99 c では、全ての星の半分が 8.1° の内側に入る。真正面は D = 14.1 で、5800 K の星が 82,000 K に輝く。可視域の明るさは山(D = 3.2 付近で ×3.5)を越えて下がっていく。光のほとんどが紫外線になったため。',
    skyNoteAny:
      'γ = {gamma}: 全ての星の半分が進む向きから {cone}° 以内に見える。真正面の光は {ahead} 倍青く、真後ろは {behind} 倍赤い。',
  },
};

/** @type {Lang} */
let current = 'en';
/** @type {((lang: Lang) => void)[]} */
const listeners = [];

export const getLang = () => current;

/**
 * The word for `key` in the current language, or the English word when it has no translation yet.
 * @param {string} key
 */
export function obs(key) {
  return OBS[current][key] ?? OBS.en[key] ?? key;
}

/**
 * The word for `key` with every `{name}` replaced by `values[name]` (numbers are formatted by the caller).
 * @param {string} key
 * @param {Record<string, string | number>} values
 */
export const obsWith = (key, values) =>
  obs(key).replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? `{${name}}`));

/**
 * Whether `key` has its own word in the current language (false: the English fallback is shown).
 * @param {string} key
 */
export const translated = (key) => key in OBS[current];

/**
 * Runs `listener` after every language switch (the black-hole and window panels redraw their own words).
 * @param {(lang: Lang) => void} listener
 */
export function onLang(listener) {
  listeners.push(listener);
}

/**
 * Words every [data-i18n] element; [data-i18n-aria] sets aria-label and title, [data-i18n-label] aria-label only. Sections that wait for their
 * own child Issue carry [data-i18n-fallback] and are marked lang="en" while the page is Japanese.
 * @param {ParentNode} root
 */
function paint(root) {
  for (const el of root.querySelectorAll('[data-i18n]')) {
    if (!(el instanceof HTMLElement)) continue;
    const key = el.dataset.i18n ?? '';
    el.textContent = obs(key);
    fallback(el, !translated(key));
  }
  for (const el of root.querySelectorAll('[data-i18n-aria]')) {
    if (!(el instanceof HTMLElement)) continue;
    const key = el.dataset.i18nAria ?? '';
    el.setAttribute('aria-label', obs(key));
    el.title = obs(key);
  }
  // [data-i18n-label] sets only aria-label: a canvas or a section is named for the reader without a hover title.
  for (const el of root.querySelectorAll('[data-i18n-label]')) {
    if (!(el instanceof HTMLElement)) continue;
    el.setAttribute('aria-label', obs(el.dataset.i18nLabel ?? ''));
  }
  for (const el of root.querySelectorAll('[data-i18n-fallback]'))
    if (el instanceof HTMLElement) fallback(el, true);
}

/**
 * Marks `el` lang="en" while the page is Japanese and `english` says its words are still the English fallback.
 * @param {HTMLElement} el
 * @param {boolean} english
 */
export function fallback(el, english) {
  if (current === 'en' || !english) el.removeAttribute('lang');
  else el.lang = 'en';
}

/**
 * Switches the observatory to `lang`: html lang, the dictionary words, the fallback marks, then the listeners.
 * Nothing is stored: a reload starts from the ?lang= of the address.
 * @param {Lang} lang
 */
export function setLang(lang) {
  current = lang;
  document.documentElement.lang = lang;
  paint(document);
  for (const listener of listeners) listener(lang);
}
