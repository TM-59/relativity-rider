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
    // B5 (#110): the how-to-play page.
    htpTitle: 'How to play',
    htpNote:
      'Each panel teaches its controls the first time you open it, one at a time. What you have read is kept for this tab only (nothing is saved); “Practise again” runs a lesson once more and changes nothing in the trip, the orbit or the sky.',
    htpFlight: 'Free flight',
    htpDemo: 'The 1 g experiment',
    htpStory: 'The Long Echo (starts when you fly the story)',
    htpOrbit: 'Orbit a black hole',
    htpSky: 'The view from the window',
    htpRead: 'read in this tab',
    htpUnread: 'not read yet',
    htpAgain: 'Practise again',
    // C1 (#111): free flight, the 1 g experiment, the two-clock chart, the field notes and the footer.
    introTitle1: 'Fly to a star 4.2 ly away.',
    introTitle2: 'Stop there, younger than your twin.',
    panelSpace: 'Spacetime diagram',
    sceneView:
      "Spacetime diagram in the Earth frame: position in light-years across, Earth time in years upwards, with the light cone, the star's worldline and the rocket's computed worldline.",
    sceneArt: 'Painted sky is decoration · lines are the computed worldline',
    goalArrived: 'Arrived at rest on the star',
    legend: 'Legend',
    keyWorld: 'rocket worldline (computed)',
    keyCone: 'light from Earth at t = 0 (v = c)',
    keyStar: 'the star at x = 4.2 ly',
    keyNow: "rocket's “now” (equal ship time)",
    keyEarth: 'Earth',
    readouts: 'Rocket readouts',
    tSpeed: 'SPEED v / c',
    tGamma: 'LORENTZ γ',
    tPos: 'POSITION x',
    tGap: 'TWIN GAP t − τ',
    ly: 'ly',
    controls: 'Rocket controls',
    engineEyebrow: 'YOUR ENGINE',
    engineTitle1: 'Burn. Flip.',
    engineTitle2: 'Burn back.',
    flightGoal:
      'Hold a button (or {W} / {S}) for a constant proper acceleration of about 1 g. Release to coast. Arrive within 0.05 ly of the star, slower than 0.05 c.',
    accel: 'Accelerate',
    decel: 'Decelerate',
    accelName: 'Accelerate toward the star',
    decelName: 'Decelerate',
    engOffRest: 'Engine off · at rest on the star',
    engOff: 'Engine off',
    engOnFwd: 'Engine on · +1 g toward the star',
    engOnBack: 'Engine on · −1 g (braking)',
    engCoast: 'Engine off · coasting',
    modeFlight: 'MANUAL FLIGHT',
    modeDemo: '1 g FLIP-AND-BURN',
    stArrived: 'Arrived · {tau} yr on board, {t} yr on Earth',
    stOut: 'Out of fuel time · back to Earth to try again',
    stPaused: 'Paused',
    stReady: 'Ready on Earth · hold Accelerate',
    stPast: 'Past the star · decelerate to turn back',
    stBack: 'Heading back toward the star',
    stBurn: 'Burning toward the star',
    stBraking: 'Braking · burning back',
    stBurnHome: 'Burning back toward Earth',
    stCoast: 'Coasting at {v} c',
    demoEyebrow: 'OR WATCH AN EXPERIMENT',
    demoButton: '1 g flip-and-burn trip',
    noteFlight:
      'Your engine, your trip. Burn toward the star, flip half way and burn back to stop on it.',
    noteDemo:
      'Full 1 g toward the star for 1.76 yr of ship time, then full 1 g back. The model is not told where to stop; it arrives because the two halves are symmetric. Controls are locked during the experiment.',
    analysis: 'The two clocks over the trip',
    chartTitle: 'Two clocks',
    chartEarth: 'Earth time t',
    chartShip: 'ship time τ',
    plotView: 'Earth time and ship time in years against the number of engine steps',
    plotNote:
      "Horizontal axis: ship time τ in years. While the rocket is at rest the two lines run together; at speed Earth's clock pulls ahead by the factor γ.",
    axisX: 'position x [ly], Earth frame',
    axisT: 'Earth time t [yr]',
    starLabel: 'star · {d} ly',
    plotYears: 'years',
    plotShip: 'ship time τ [yr]',
    notesTitle: 'Same distance, less time on board.',
    notesBody:
      "At a constant 1 g the rocket reaches the half-way point at 0.95 c. The full flip-and-burn trip takes 3.53 years on Vela's clock and 5.82 years on Oren's. The worldline never leaves the light cone: nothing here goes faster than light.",
    notesModel: 'The same model as the terminal game',
    notesModelBody:
      'Each step advances the ship clock by 0.0044 yr with the exact closed form of hyperbolic motion (units c = 1, years and light-years), in C compiled to WebAssembly. JavaScript only draws and reads inputs. The paintings and the two foxes are illustrations; their markers sit on computed events.',
    footerSub: '/ C11 special relativity',
    footerMotto: 'Every clock is right. They just disagree.',
    // C3 (#113): the cue over the story's pinned choices while words are hidden below them.
    storyMore: 'More below ↓',
    // C4 (#114): the black-hole orbit, its legends, readouts and controls, and the words it draws.
    bhTitle: 'Orbit a black hole.',
    bhIntro:
      'General relativity around a mass M (G = c = 1: lengths and times in units of M; for the Sun M = 1.48 km). The same C, compiled to WebAssembly, integrates the geodesic with a fourth-order symplectic step. The orbit turns a little every lap, light bends and can be captured, and no circular orbit survives inside 6 M.',
    bhPanel: 'Orbital plane and effective potential',
    bhOrbitView:
      "Orbital plane seen from above: the hole (black disc, radius 2M), the photon sphere at 3M (dashed pink), the innermost stable circular orbit at 6M (dashed green), the computed relativistic orbit (orange) and Newton's orbit from the same start (dashed blue).",
    bhLines: 'Lines are computed geodesics, not pictures',
    bhLegend: 'Legend of the orbit',
    bhKeyGr: 'general relativity (computed)',
    bhKeyNewton: 'Newton / straight line, same start',
    bhKeyHole: 'horizon 2M',
    bhKeyPhoton: 'photon sphere 3M',
    bhKeyIsco: 'innermost stable orbit 6M',
    bhKeyApsis: 'periapsis passages',
    bhPotentialView:
      "Effective potential 2V against r in units of M: relativistic (orange), Newtonian (dashed blue), the level E squared (yellow) and the body's radius (dot).",
    bhPotLegend: 'Legend of the potential',
    bhPotGr: '2V(r), relativity',
    bhPotNewton: 'Newton',
    bhPotLevel: 'E²: the body moves where 2V ≤ E²',
    bhReadouts: 'Orbit readouts',
    bhRadius: 'RADIUS r',
    bhTurn: 'TURN PER LAP (MEASURED)',
    bhBent: 'BENT INSIDE 30 M (MEASURED)',
    bhElliptic: 'ELLIPTIC INTEGRAL · 6πM/p',
    bhQuad: 'QUADRATURE · 4M/b (TOTAL)',
    bhClockRate: 'CLOCK dτ/dt · AT REST',
    bhAngle: 'ANGLE φ (DEGREES)',
    bhLaps: '{laps} laps · energy error {err}',
    bhLapsLight: 'energy error {err}',
    bhControls: 'Black-hole experiment controls',
    bhEyebrow: 'THE EXPERIMENT',
    bhCtlTitle1: 'Release a particle,',
    bhCtlTitle2: 'or send light.',
    bhWhat: 'What to release',
    bhParticleBtn: 'Particle',
    bhLightBtn: 'Light',
    bhR0: 'Start radius r₀',
    bhR0Fixed: '30 M (fixed)',
    bhL: 'Angular momentum L',
    bhB: 'Impact parameter b',
    bhLaunch: 'Launch',
    bhFreeze: 'Freeze',
    bhContinue: 'Continue',
    bhTry: 'OR TRY',
    bhRosette: 'A precessing orbit',
    bhIscoBtn: 'Near the innermost stable orbit',
    bhPlungeBtn: 'Too little angular momentum',
    bhGrazeBtn: 'Light grazing the photon sphere',
    bhCaptureBtn: 'Light captured',
    bhModeParticle: 'PARTICLE',
    bhModeLight: 'LIGHT',
    bhCaptured: 'Captured: b = {b} M < 3√3 M = {bc} M',
    bhEscaped: 'Escaped, bent by {deg}° inside 30 M',
    bhFrozen: 'Frozen',
    bhLightReady: 'Light ready at 30 M · b = {b} M',
    bhLightFlight: 'Light in flight',
    bhFell: 'Fell into the hole',
    bhStepLimit: 'Step limit reached',
    bhNoTurn: 'No turning point: this start falls in (L = {L} M)',
    bhFalling: 'Falling in',
    bhUnbound: 'Unbound: it escapes',
    bhCircular: 'Circular orbit at {r} M',
    bhBound: 'Bound orbit between {rp} M and {ra} M',
    bhPressLaunch: ' · press Launch',
    bhNoteRosette:
      'Released at 20 M with L = 4.2 M: a bound orbit between 10.3 M and 20 M. Each lap the orbit turns by about 122°; Newton’s ellipse from the same start (dashed) closes.',
    bhNoteIsco:
      'L = 3.5 M is just above √12 M: the circular orbit at 7 M is barely stable (the innermost stable one is at 6 M). Here the orbit is that circle.',
    bhNotePlunge:
      'L = 3.3 M is below √12 M: there is no barrier, so the particle falls into the hole. Newton’s orbit with the same L swings round and comes back.',
    bhNoteGraze:
      'Light with impact parameter 5.21 M, just above the critical 3√3 M = 5.196 M: it circles the photon sphere at 3 M before escaping. The dashed line is the straight path without gravity.',
    bhNoteCapture:
      'Light with b = 5 M < 3√3 M is captured: nothing stops it falling through the photon sphere and the horizon.',
    bhNoteParticle:
      'Released at rest radially at r₀ with angular momentum L. Circular orbits need L ≥ √12 M ≈ 3.46 M; the one for L = {L} M is at {circ}.',
    bhNone: 'none',
    bhNoteLight: 'Light from 30 M with impact parameter b. Below 3√3 M ≈ 5.196 M it is captured.',
    bhPlane: 'orbital plane, x and y in M · view ±{view} M',
    bhPotParticle: '2V(r) and E²',
    bhPotLight: '2V(r) = (1 − 2M/r) b²/r² and E² = 1',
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
    htpTitle: '遊び方',
    htpNote:
      '各区画は初めて開いた時に、操作を 1 つずつ教える。読んだかはこのタブの間だけ覚える(保存しない)。「もう一度練習」はその導入をもう一度出し、旅・軌道・空の数値は何も変えない。',
    htpFlight: '自由飛行',
    htpDemo: '1 g の実演',
    htpStory: '長いこだま(物語を飛ぶと始まる)',
    htpOrbit: 'ブラックホールのまわりを回る',
    htpSky: '窓からの眺め',
    htpRead: 'このタブで読んだ',
    htpUnread: 'まだ読んでいない',
    htpAgain: 'もう一度練習',
    introTitle1: '4.2 光年先の星へ飛ぶ。',
    introTitle2: 'そこで止まる。双子より若いまま。',
    panelSpace: '時空図',
    sceneView:
      '地球系の時空図: 横は位置(光年)、上は地球の時間(年)。光円錐・星の世界線・計算したロケットの世界線。',
    sceneArt: '描いた空は飾り · 線は計算した世界線',
    goalArrived: '星の上で止まって到着',
    legend: '凡例',
    keyWorld: 'ロケットの世界線(計算)',
    keyCone: 't = 0 に地球を出た光(v = c)',
    keyStar: 'x = 4.2 光年の星',
    keyNow: 'ロケットの「今」(船の時計で同時)',
    keyEarth: '地球',
    readouts: 'ロケットの計器',
    tSpeed: '速さ v / c',
    tGamma: 'ローレンツ因子 γ',
    tPos: '位置 x',
    tGap: '双子の差 t − τ',
    ly: '光年',
    controls: 'ロケットの操作',
    engineEyebrow: 'あなたのエンジン',
    engineTitle1: '噴射。反転。',
    engineTitle2: '逆噴射。',
    flightGoal:
      'ボタン(または {W} / {S})を押している間、約 1 g の一定の固有加速度。離すと慣性で進む。星から 0.05 光年以内に、0.05 c より遅く着く。',
    accel: '加速',
    decel: '減速',
    accelName: '星へ向けて加速',
    decelName: '減速',
    engOffRest: 'エンジン停止 · 星の上で静止',
    engOff: 'エンジン停止',
    engOnFwd: 'エンジン噴射 · 星へ +1 g',
    engOnBack: 'エンジン噴射 · −1 g(制動)',
    engCoast: 'エンジン停止 · 慣性飛行',
    modeFlight: '手動飛行',
    modeDemo: '1 g の反転噴射',
    stArrived: '到着 · 船内 {tau} 年、地球 {t} 年',
    stOut: '燃料の時間切れ · 地球に戻ってやり直す',
    stPaused: '一時停止中',
    stReady: '地球で待機 ·「加速」を押し続ける',
    stPast: '星を過ぎた · 減速して引き返す',
    stBack: '星へ引き返している',
    stBurn: '星へ向けて噴射中',
    stBraking: '制動 · 逆噴射中',
    stBurnHome: '地球へ向けて噴射中',
    stCoast: '{v} c で慣性飛行',
    demoEyebrow: 'または実験を見る',
    demoButton: '1 g で反転噴射する旅',
    noteFlight:
      'あなたのエンジン、あなたの旅。星へ向けて噴射し、半分で反転して逆噴射し、星の上で止まる。',
    noteDemo:
      '船の時計で 1.76 年のあいだ星へ 1 g、その後 1 g で逆噴射。モデルには止まる場所を教えていない。前半と後半が対称なので着く。実験の間は操作できない。',
    analysis: '旅のあいだの 2 つの時計',
    chartTitle: '2 つの時計',
    chartEarth: '地球の時間 t',
    chartShip: '船の時間 τ',
    plotView: 'エンジンの刻みに沿った地球の時間と船の時間(年)',
    plotNote:
      '横軸: 船の時間 τ(年)。ロケットが止まっている間は 2 本の線が重なり、速いと地球の時計が γ 倍で先へ進む。',
    axisX: '位置 x [光年]、地球系',
    axisT: '地球の時間 t [年]',
    starLabel: '星 · {d} 光年',
    plotYears: '年',
    plotShip: '船の時間 τ [年]',
    notesTitle: '同じ距離、船の上では短い時間。',
    notesBody:
      '一定の 1 g で、ロケットは中間点で 0.95 c に達する。反転噴射の旅の全体は、ヴェラの時計で 3.53 年、オレンの時計で 5.82 年。世界線は光円錐の外に出ない。ここでは光より速い物は無い。',
    notesModel: '端末版と同じモデル',
    notesModelBody:
      '1 刻みごとに、双曲運動の厳密な閉形式で船の時計を 0.0044 年進める(単位 c = 1、年と光年)。計算は WebAssembly にした C。JavaScript は描画と入力の読み取りだけ。絵と 2 人の狐は挿絵で、目印は計算した事象の上に置く。',
    footerSub: '/ C11 の特殊相対論',
    footerMotto: 'どの時計も正しい。ただ食い違うだけ。',
    storyMore: '続きは下に ↓',
    bhTitle: 'ブラックホールのまわりを回る。',
    bhIntro:
      '質量 M のまわりの一般相対論(G = c = 1: 長さと時間は M を単位にする。太陽なら M = 1.48 km)。WebAssembly にした同じ C が、4 次のシンプレクティックな刻みで測地線を積分する。軌道は 1 周ごとに少しずつ回り、光は曲がって捕まることもあり、6 M より内側では円軌道が保てない。',
    bhPanel: '軌道面と有効ポテンシャル',
    bhOrbitView:
      '上から見た軌道面: ブラックホール(黒い円、半径 2M)、3M の光子球(桃の破線)、6M の最も内側の安定な円軌道(緑の破線)、計算した相対論の軌道(橙)、同じ出発点からのニュートンの軌道(青の破線)。',
    bhLines: '線は計算した測地線で、絵ではない',
    bhLegend: '軌道の凡例',
    bhKeyGr: '一般相対論(計算)',
    bhKeyNewton: 'ニュートン / 直線、同じ出発点',
    bhKeyHole: '地平面 2M',
    bhKeyPhoton: '光子球 3M',
    bhKeyIsco: '最も内側の安定な円軌道 6M',
    bhKeyApsis: '近点の通過',
    bhPotentialView:
      '有効ポテンシャル 2V と r(M 単位): 相対論(橙)、ニュートン(青の破線)、E² の水準(黄)、物体の今の半径(点)。',
    bhPotLegend: 'ポテンシャルの凡例',
    bhPotGr: '2V(r)、相対論',
    bhPotNewton: 'ニュートン',
    bhPotLevel: 'E²: 物体は 2V ≤ E² の所を動く',
    bhReadouts: '軌道の計器',
    bhRadius: '半径 r',
    bhTurn: '1 周の回り(実測)',
    bhBent: '30 M の内側で曲がった角(実測)',
    bhElliptic: '楕円積分 · 6πM/p',
    bhQuad: '数値積分 · 4M/b(全体)',
    bhClockRate: '時計 dτ/dt · 静止',
    bhAngle: '角 φ(度)',
    bhLaps: '{laps} 周 · エネルギーの誤差 {err}',
    bhLapsLight: 'エネルギーの誤差 {err}',
    bhControls: 'ブラックホールの実験の操作',
    bhEyebrow: '実験',
    bhCtlTitle1: '粒子を放つか、',
    bhCtlTitle2: '光を送る。',
    bhWhat: '放つもの',
    bhParticleBtn: '粒子',
    bhLightBtn: '光',
    bhR0: '出発の半径 r₀',
    bhR0Fixed: '30 M(固定)',
    bhL: '角運動量 L',
    bhB: '衝突パラメータ b',
    bhLaunch: '放つ',
    bhFreeze: '止める',
    bhContinue: '続ける',
    bhTry: 'または試す',
    bhRosette: '近点が回る軌道',
    bhIscoBtn: '最も内側の安定な円軌道の近く',
    bhPlungeBtn: '角運動量が足りない',
    bhGrazeBtn: '光子球をかすめる光',
    bhCaptureBtn: '捕まる光',
    bhModeParticle: '粒子',
    bhModeLight: '光',
    bhCaptured: '捕まった: b = {b} M < 3√3 M = {bc} M',
    bhEscaped: '逃げた。30 M の内側で {deg}° 曲がった',
    bhFrozen: '止めている',
    bhLightReady: '30 M で光の用意 · b = {b} M',
    bhLightFlight: '光が進んでいる',
    bhFell: 'ブラックホールに落ちた',
    bhStepLimit: '刻みの上限に達した',
    bhNoTurn: '折り返し点が無い: この出発は落ちる(L = {L} M)',
    bhFalling: '落ちていく',
    bhUnbound: '束縛されない: 逃げる',
    bhCircular: '{r} M の円軌道',
    bhBound: '{rp} M と {ra} M のあいだの束縛軌道',
    bhPressLaunch: ' ·「放つ」を押す',
    bhNoteRosette:
      '20 M から L = 4.2 M で放つ: 10.3 M と 20 M のあいだの束縛軌道。1 周ごとに軌道は約 122° 回る。同じ出発点からのニュートンの楕円(破線)は閉じる。',
    bhNoteIsco:
      'L = 3.5 M は √12 M をわずかに上回る: 7 M の円軌道はかろうじて安定(最も内側の安定な円軌道は 6 M)。ここでは軌道がその円になる。',
    bhNotePlunge:
      'L = 3.3 M は √12 M より小さい: 壁が無いので、粒子はブラックホールに落ちる。同じ L のニュートンの軌道は回り込んで戻ってくる。',
    bhNoteGraze:
      '衝突パラメータ 5.21 M の光。臨界の 3√3 M = 5.196 M をわずかに上回り、3 M の光子球を回ってから逃げる。破線は重力の無い時の直進の道。',
    bhNoteCapture: 'b = 5 M < 3√3 M の光は捕まる: 光子球と地平面を落ちていくのを止める物は無い。',
    bhNoteParticle:
      'r₀ で動径方向の速さ 0、角運動量 L で放つ。円軌道には L ≥ √12 M ≈ 3.46 M が要る。L = {L} M の円軌道は {circ}。',
    bhNone: '無い',
    bhNoteLight: '30 M から衝突パラメータ b の光。3√3 M ≈ 5.196 M より下では捕まる。',
    bhPlane: '軌道面、x と y は M 単位 · 表示 ±{view} M',
    bhPotParticle: '2V(r) と E²',
    bhPotLight: '2V(r) = (1 − 2M/r) b²/r² と E² = 1',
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
