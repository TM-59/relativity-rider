// "The Long Echo": the words of the story. Scenes open where the C trip says (src/courier.c); index = CS_* in src/courier.h.
// Every number of the trip (fuel, holds, the dust, rescues) lives in C; these lines only say what happened.
export const UI = {
  en: {
    lang: '日本語',
    langLabel: 'Switch the story to Japanese',
    storyButton: 'Fly The Long Echo',
    storyEyebrow: 'OR FLY THE STORY',
    storyNote:
      'Five legs: Earth, the Gate, the Depot, Kestrel Post at the star, the Midway buoy, home. Hold Burn toward the marker, hold Brake to stop on it.',
    mode: 'THE LONG ECHO',
    burn: 'Burn toward the marker',
    brake: 'Brake',
    burnKey: 'Burn',
    brakeKey: 'Brake',
    tank: 'TANK',
    red: 'IN THE RED',
    failures: 'RESCUES',
    marker: 'TO THE MARKER',
    brakeRead: 'BRAKE DISTANCE (READ)',
    echo: "OREN'S ECHO",
    echoOn: 'clear',
    echoDust: 'scattered',
    echoOff: 'silent',
    yr: 'yr',
    ly: 'ly',
    legs: [
      'Earth to the Gate',
      'out to the Depot',
      'through the dust to Kestrel',
      'back to the Midway buoy',
      'the last leg home',
    ],
    leg: (/** @type {number} */ n, /** @type {string} */ name) => `Leg ${n} of 5 · ${name}`,
    turnNow: 'Oren: “Turn now.”',
    holding: (/** @type {number} */ left) => `Holding on the marker · ${left.toFixed(1)} yr left`,
    drifting: 'Engine dead · drifting until help comes',
    burning: 'Burning toward the marker',
    braking: 'Braking',
    coasting: (/** @type {number} */ v) => `Coasting at ${Math.abs(v).toFixed(2)} c`,
    onMark: 'On the marker',
    banners: ['', 'MARKER REACHED', 'RESCUED · A FAILURE', 'THE CLAMP GLANCED OFF · A FAILURE'],
    engineOn: 'Engine on · 1 g',
    engineBrake: 'Engine on · braking at 1 g',
    engineOff: 'Engine off · coasting',
    engineDead: 'Engine dead · drifting',
    goal: 'Hold Burn toward the marker. When Oren calls “turn now” — or the brake distance reaches the distance left — let go and hold Brake. You stop on the marker within 0.05 ly, slower than 0.05 c.',
    clocks: (/** @type {number} */ tau, /** @type {number} */ t) =>
      `Vela's clock: ${tau.toFixed(2)} yr. Oren's clock: ${t.toFixed(2)} yr. Between them: ${(t - tau).toFixed(2)} yr.`,
    restart: 'Fly it again',
    reached: (/** @type {number} */ n, /** @type {string} */ name) =>
      `Leg ${n} of 5 cleared · ${name}`,
    failed: (/** @type {number} */ n) => `Rescue ${n} · the trip goes on`,
    tally: {
      title: 'WHAT THE TRIP WON · WHAT IT COST',
      legs: 'legs flown',
      gap: 'Oren aged more',
      fuel: 'left in the tank',
      red: 'in the red',
      rescues: 'rescues',
    },
    toObservatory: 'Back to free flight',
  },
  ja: {
    lang: 'English',
    langLabel: '物語を英語に切り替える',
    storyButton: '物語「長いこだま」を飛ぶ',
    storyEyebrow: 'または物語を飛ぶ',
    storyNote:
      '5 区間: 地球、ゲート、補給所、恒星のケストレル基地、中間ブイ、そして家へ。目標へ向かって「噴射」を押し続け、「制動」で目標の上に止まる。',
    mode: '長いこだま',
    burn: '目標へ噴射',
    brake: '制動',
    burnKey: '噴射',
    brakeKey: '制動',
    tank: '燃料',
    red: '赤ゲージの時間',
    failures: '救助',
    marker: '目標まで',
    brakeRead: '制動距離(表示)',
    echo: 'オレンのこだま',
    echoOn: '届いている',
    echoDust: '乱れている',
    echoOff: '途絶えた',
    yr: '年',
    ly: '光年',
    legs: [
      '地球からゲートへ',
      '補給所へ',
      '塵の中をケストレルへ',
      '中間ブイへ戻る',
      '家までの最後の区間',
    ],
    leg: (/** @type {number} */ n, /** @type {string} */ name) => `区間 ${n}/5 · ${name}`,
    turnNow: 'オレン「いま、反転」',
    holding: (/** @type {number} */ left) => `目標の上で待機中 · 残り ${left.toFixed(1)} 年`,
    drifting: 'エンジン停止 · 救助が来るまで漂流中',
    burning: '目標へ噴射中',
    braking: '制動中',
    coasting: (/** @type {number} */ v) => `慣性飛行 ${Math.abs(v).toFixed(2)} c`,
    onMark: '目標の上',
    banners: ['', '目標に到着', '救助された · 失敗 1 回', 'クランプが外れた · 失敗 1 回'],
    engineOn: 'エンジン作動 · 1 g',
    engineBrake: 'エンジン作動 · 1 g で制動',
    engineOff: 'エンジン停止 · 慣性飛行',
    engineDead: 'エンジン停止 · 漂流中',
    goal: '目標へ向けて「噴射」を押し続ける。オレンが「いま、反転」と言ったら — あるいは制動距離が残りの距離に届いたら — 手を離して「制動」を押す。目標から 0.05 光年以内、0.05 c 未満で止まれば到着。',
    clocks: (/** @type {number} */ tau, /** @type {number} */ t) =>
      `ヴェラの時計: ${tau.toFixed(2)} 年。オレンの時計: ${t.toFixed(2)} 年。二人の差: ${(t - tau).toFixed(2)} 年。`,
    restart: 'もう一度飛ぶ',
    reached: (/** @type {number} */ n, /** @type {string} */ name) => `区間 ${n}/5 達成 · ${name}`,
    failed: (/** @type {number} */ n) => `救助 ${n} 回目 · 旅は続く`,
    tally: {
      title: '旅で得たもの · 払ったもの',
      legs: '飛んだ区間',
      gap: 'オレンが多く歳をとった',
      fuel: '燃料の残り',
      red: '赤ゲージの時間',
      rescues: '救助',
    },
    toObservatory: '自由飛行に戻る',
  },
};

// who: 'oren' | 'vela' | 'hask' | '' (narration). Lines with `when` show only on that path.
/** @typedef {{en: string, ja: string}} Words */
/** @typedef {'oren' | 'vela' | 'hask' | ''} Who */
/** @typedef {[Who, Words] | [Who, Words, 'calibrated' | 'uncalibrated']} Line */
/**
 * A scene of the story; `endings` replaces the lines at Home (one list per ending).
 * @typedef {{id: string, title: Words, heavy?: boolean, lines?: Line[], endings?: Words[][], note?: Words, options: Words[]}} Scene
 */
/** @type {Scene[]} */
export const SCENES = [
  {
    id: 'pad',
    title: { en: 'The pad under the dish', ja: 'アンテナの下の発射台' },
    lines: [
      [
        'oren',
        {
          en: "Tank's topped up from the dish generator. We'll eat cold for a month. Mum says that's a fair trade.",
          ja: 'アンテナの発電機から燃料を足しておいた。ひと月は冷たい飯だ。母さんは割に合うってさ。',
        },
      ],
      [
        'oren',
        {
          en: "And this is Mum's watch. She wound it this morning. It will run slow to us the whole way. Bring it back slow.",
          ja: 'それと、母さんの時計。今朝ねじを巻いてた。向こうにいる間ずっと、こっちより遅れて進む。遅れたまま持って帰ってこい。',
        },
      ],
      [
        'oren',
        {
          en: 'Burn to half. Turn. Burn to nothing. I will range you every year. When I say turn, turn.',
          ja: '半分まで噴かす。反転。止まるまで噴かす。毎年こっちから測距する。おれが反転と言ったら、反転しろ。',
        },
      ],
      ['vela', { en: "And if I can't hear you?", ja: '聞こえなかったら?' }],
      [
        'oren',
        {
          en: 'Then you count. You were always the one who counted.',
          ja: 'そのときは自分で数えろ。数えるのはいつもお前だった。',
        },
      ],
    ],
    note: {
      en: 'Hold BURN toward the marker. When Oren calls “turn now”, let go and hold BRAKE until you stop on it.',
      ja: '目標へ向けて「噴射」を押し続ける。オレンが「いま、反転」と言ったら手を離し、止まるまで「制動」を押す。',
    },
    options: [{ en: 'Lift off', ja: '発進する' }],
  },
  {
    id: 'gate',
    title: { en: 'Half rations', ja: '半分の配給' },
    lines: [
      [
        'hask',
        {
          en: "Kestrel Post to the courier. The greenhouse died in the frost. We're on half rations until your seed stock lands. Every year you save is a year of half rations we don't eat.",
          ja: 'ケストレル基地から運び屋へ。温室は霜で全滅した。種が届くまで配給は半分だ。お前が一年縮めれば、半分の配給が一年減る。',
        },
      ],
      [
        'oren',
        {
          en: "Vela, the dust lane past the Depot has thickened. Hold at the Gate and I'll calibrate your readout. One pulse there and back. From where you are that's a light round trip. It costs what it costs.",
          ja: 'ヴェラ、補給所の先の塵の帯が濃くなってる。ゲートで待てば、表示を較正してやれる。往復一回の信号だ。そこからだと光の往復ぶんかかる。かかるものはかかる。',
        },
      ],
      ['vela', { en: "Hask's people are hungry now.", ja: 'ハスクのところは、いま飢えてる。' }],
      [
        'oren',
        {
          en: "And you'll be blind in the dust. Pick one.",
          ja: 'で、お前は塵の中で目隠しになる。どっちか選べ。',
        },
      ],
    ],
    options: [
      {
        en: "Hold at the Gate for Oren's calibration (a light round trip)",
        ja: 'ゲートでオレンの較正を待つ(光の往復ぶん)',
      },
      { en: 'Go on now', ja: 'いま先へ進む' },
    ],
  },
  {
    id: 'depot',
    title: { en: 'The Depot', ja: '補給所' },
    lines: [
      [
        'oren',
        {
          en: "Echo's clean! You're a dot on the dish screen, Vela. A real one, not a guess!",
          ja: 'こだまがきれいだ! お前、アンテナの画面の点になってる。推測じゃない、本物の点だ!',
        },
      ],
      [
        'oren',
        {
          en: "Mum put the lamp in the window. The whole street came out to watch the dish turn. She says it stays lit until you're back.",
          ja: '母さんが窓にランプを置いた。アンテナが回るのを見に、通りじゅうが出てきた。帰ってくるまで消さないってさ。',
        },
      ],
      [
        'vela',
        {
          en: "Tell her I've got her watch. It's running.",
          ja: '時計はちゃんと持ってるって伝えて。動いてるよ。',
        },
      ],
    ],
    note: { en: "The Depot's cache goes into your tank.", ja: '補給所の備蓄が燃料タンクに入る。' },
    options: [{ en: 'Take the cache aboard', ja: '備蓄を積み込む' }],
  },
  {
    id: 'dust',
    title: { en: 'Dust in the lane', ja: '航路の塵' },
    heavy: true,
    lines: [
      [
        'vela',
        {
          en: "Oren. The charts said this lane was clear. It isn't clear. It's hissing on the hull.",
          ja: 'オレン。海図では、この航路は空いてるはずだった。空いてない。船体で砂が鳴ってる。',
        },
      ],
      [
        'oren',
        {
          en: "The charts were made from Earth. Thirty years of light late. Nobody's been out to look.",
          ja: '海図は地球で作ったものだ。光で三十年遅れてる。誰も見に行っていない。',
        },
      ],
      [
        'vela',
        {
          en: 'Then why did we trust them? Why am I out here on a guess?',
          ja: 'じゃあ、なんで信じたの。なんで私は推測の上を飛んでるの。',
        },
      ],
      [
        '',
        {
          en: 'Something is pitting the tank lining. The readout jumps.',
          ja: '何かが燃料タンクの内張りを削っている。表示が跳ねる。',
        },
      ],
      [
        '',
        { en: 'His next pulse comes back as noise.', ja: '次の信号は雑音になって返ってくる。' },
        'uncalibrated',
      ],
      [
        '',
        {
          en: "His next pulse comes back clean. The Gate's calibration holds.",
          ja: '次の信号はきれいに返ってくる。ゲートでの較正が効いている。',
        },
        'calibrated',
      ],
    ],
    note: {
      en: "In the dust the tank leaks and the readout jumps. Uncalibrated, Oren's call does not get through.",
      ja: '塵の中では燃料が漏れ、表示が跳ねる。較正していなければ、オレンの声は届かない。',
    },
    options: [{ en: 'Fly into the dust', ja: '塵の中へ' }],
  },
  {
    id: 'star',
    title: { en: 'Kestrel Post', ja: 'ケストレル基地' },
    heavy: true,
    lines: [
      [
        '',
        {
          en: "Kestrel takes the seed stock. Hask doesn't thank you. He carries the crates in himself, one at a time.",
          ja: 'ケストレルが種を受け取る。ハスクは礼を言わない。箱を一つずつ、自分で運び込む。',
        },
      ],
      [
        '',
        {
          en: "The dish's echo is waiting in Kestrel's log. It left Earth four years and two months before you landed.",
          ja: 'ケストレルの記録に、アンテナのこだまが届いていた。あなたが着く四年二か月前に、地球を出た信号だ。',
        },
      ],
      [
        'oren',
        {
          en: 'Vela. Mum died in the winter. The second winter after you left. In her sleep. The lamp was still on.',
          ja: 'ヴェラ。母さんが死んだ。お前が出て二度目の冬だ。眠ったまま。ランプは点いたままだった。',
        },
      ],
      [
        'oren',
        {
          en: "For me that was three winters ago. For you it's... I don't know what it is for you. This morning, maybe.",
          ja: 'おれには三度前の冬のことだ。お前には……お前にはいつのことになるのか、わからない。今朝くらいか。',
        },
      ],
      [
        'hask',
        {
          en: "Our tanker's coming in from the ice field. Wait for it and you fly home full. It's a long wait. Or go now, on what we've got.",
          ja: 'うちのタンカーが氷原から戻ってくる。待てば満タンで帰れる。長く待つ。それとも、いまある分で行くか。',
        },
      ],
    ],
    options: [
      {
        en: "Wait for Kestrel's tanker (a long wait, a fuller tank)",
        ja: 'ケストレルのタンカーを待つ(長い待ち、多めの燃料)',
      },
      { en: 'Turn for home now', ja: 'いますぐ家へ向かう' },
    ],
  },
  {
    id: 'silence',
    title: { en: 'The dish goes quiet', ja: 'アンテナが黙る' },
    heavy: true,
    lines: [
      [
        'oren',
        {
          en: "They're switching the dish off at the end of the month. I can't keep it without her. This is the last pulse.",
          ja: '月末でアンテナを止める。母さんなしでは維持できない。これが最後の信号だ。',
        },
      ],
      [
        'oren',
        {
          en: "You don't need me to say it. You never did.",
          ja: 'おれが言わなくても、お前はわかってる。最初からそうだった。',
        },
      ],
      [
        '',
        {
          en: "The next pulse doesn't come. Your readout drifts on its own.",
          ja: '次の信号は来ない。表示がひとりでに揺れる。',
        },
      ],
      [
        'vela',
        {
          en: 'Burn to half. Turn. Burn to nothing.',
          ja: '半分まで噴かす。反転。止まるまで噴かす。',
        },
      ],
    ],
    note: {
      en: 'From here nobody steadies your readout or calls the turn. A dry tank drifts until Kestrel’s tug finds you.',
      ja: 'ここからは誰も表示を安定させず、反転も知らせない。燃料が尽きれば、ケストレルの曳船が見つけるまで漂う。',
    },
    options: [{ en: 'Fly on', ja: '飛び続ける' }],
  },
  {
    id: 'home',
    title: { en: 'Home', ja: '家' },
    endings: [
      // 0: waited for the tanker at Kestrel
      [
        {
          en: 'You come down on the pad at last, later than you meant to. The dish mast is dark. The window lamp is not.',
          ja: 'ようやく発射台に降りる。思っていたより遅くなった。アンテナの柱は暗い。窓のランプは暗くない。',
        },
        {
          en: 'Oren is at the pad in her coat. He is older than you now, and he says so before he says hello.',
          ja: 'オレンが母さんのコートを着て発射台にいる。いまは彼のほうが年上で、こんにちはより先にそれを言う。',
        },
        {
          en: "Mum's watch, in your pocket, has lost exactly the years you weren't here. You hand it to him slow.",
          ja: 'ポケットの母さんの時計は、あなたがいなかった年月のぶんだけ遅れている。遅れたまま、彼に渡す。',
        },
      ],
      // 1: turned for home at once
      [
        {
          en: 'You come in on fumes, a long time before anyone planned for. Nobody is on the pad.',
          ja: '燃料をほとんど使い切って、誰の予定よりずっと早く帰り着く。発射台には誰もいない。',
        },
        {
          en: 'Then Oren comes running across the field with his glasses in his hand, shouting your name as if the dish could still carry it.',
          ja: 'それから、オレンが眼鏡を手に持って野原を走ってくる。アンテナがまだ届けてくれるかのように、あなたの名前を叫びながら。',
        },
        {
          en: 'You give him the watch. He holds it to his ear the way she used to and listens to it count out of step with his.',
          ja: 'あなたは時計を渡す。彼は母さんがしていたように耳に当て、自分の時計とずれて刻む音を聞く。',
        },
      ],
    ],
    options: [{ en: 'Fly it again', ja: 'もう一度飛ぶ' }],
  },
];

export const NAMES = {
  en: { oren: 'Oren', vela: 'Vela', hask: 'Hask' },
  ja: { oren: 'オレン', vela: 'ヴェラ', hask: 'ハスク' },
};
