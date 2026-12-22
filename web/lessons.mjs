// The words of the first-time walk-through (#106 B1, #107 B2, #108 B3, #109 B4), English and Japanese.
// Which step is done is decided in app.mjs from the C values; this file only holds what each step says.

/** @typedef {Record<'en' | 'ja', string>} Words */

/** @type {Record<'flight' | 'demo' | 'story' | 'orbit' | 'sky', Words[]>} */
export const LESSONS = {
  flight: [
    {
      en: 'Hold Accelerate (or W). The engine pushes at 1 g and the worldline bends toward the star.',
      ja: '「Accelerate」(または W)を押し続ける。1 g で押され、世界線が星の方へ曲がる。',
    },
    {
      en: 'Let go. The engine stops and the rocket coasts at the speed it reached.',
      ja: '手を離す。エンジンが止まり、ロケットはその速さのまま慣性で進む。',
    },
    {
      en: "Compare the two clocks: Oren's Earth clock t runs ahead of Vela's ship clock τ.",
      ja: '2 つの時計を見比べる。地球のオレンの時計 t が、船のヴェラの時計 τ より先に進む。',
    },
    {
      en: 'Hold Decelerate (or S). The engine pushes back at 1 g and slows you down.',
      ja: '「Decelerate」(または S)を押し続ける。逆向きに 1 g で押され、速さが落ちる。',
    },
    {
      en: 'Press Back to Earth (or R) to start again from rest.',
      ja: '「Back to Earth」(または R)で、止まった状態からやり直す。',
    },
  ],
  demo: [
    {
      en: 'Press the 1 g flip-and-burn trip to watch the whole experiment.',
      ja: '「1 g flip-and-burn trip」を押し、実験を最初から最後まで見る。',
    },
    {
      en: "The orange line is the computed worldline, the dashed line the rocket's “now”. The foxes only mark computed events.",
      ja: '橙の線が計算した世界線、点線がロケットの「今」。狐の絵は計算した事象に置いた目印だけ。',
    },
    {
      en: 'Press Pause (or P) to freeze the experiment and read the clocks.',
      ja: '「Pause」(または P)で実験を止めて、時計を読む。',
    },
    {
      en: 'Press Back to Earth (or R) to fly by yourself again.',
      ja: '「Back to Earth」(または R)で、自分の飛行に戻る。',
    },
  ],
  story: [
    {
      en: 'Read the scene and pick an answer. The trip waits for you.',
      ja: '場面を読んで、答えを選ぶ。旅はあなたを待っている。',
    },
    {
      en: 'Hold Burn toward the marker.',
      ja: '「噴射」を押し続けて、目標へ向かう。',
    },
    {
      en: 'When Oren says “turn now”, or the brake distance reaches the distance left, hold Brake.',
      ja: 'オレンが「いま、反転」と言ったら、または制動距離が残りの距離に届いたら、「制動」を押し続ける。',
    },
    {
      en: 'Stop on the marker: within 0.05 ly, slower than 0.05 c. The corner meter shows the way left and the brake tick.',
      ja: '目標の上で止まる: 0.05 光年以内、0.05 c 未満。右下の計器が残りの道と制動の目盛りを示す。',
    },
  ],
  // The black hole (#109): general relativity in units of M, its own C integrator; not the rocket's years and light-years.
  orbit: [
    {
      en: 'Press Launch. The same C integrates the relativistic orbit (orange) and Newton’s (dashed blue) from one start.',
      ja: '「Launch」を押す。同じ C が、同じ出発点から相対論の軌道(橙)とニュートンの軌道(青の点線)を積分する。',
    },
    {
      en: 'Press Freeze and read the radius r and the turn per lap, both in units of M.',
      ja: '「Freeze」で止めて、半径 r と 1 周ごとの回転を読む。どちらも M の単位。',
    },
    {
      en: 'Move the angular momentum L. The start changes and waits for the next Launch.',
      ja: '角運動量 L を動かす。出発点が変わり、次の「Launch」を待つ。',
    },
    {
      en: 'Press Too little angular momentum: below L = √12 M the curve 2V has no bump to turn the body back, and it falls into the hole.',
      ja: '「Too little angular momentum」を押す。L が √12 M より小さいと 2V の曲線に押し返す山が無く、物体は穴に落ちる。',
    },
  ],
  // The view from the window (#109): the fixed 600-star catalogue seen at speed β; the stars never move, only the light.
  sky: [
    {
      en: 'Drag the speed β. The disc “on board” is the sky from the ship: the same stars crowd toward its centre, straight ahead.',
      ja: '速さ β を動かす。「ON BOARD」の円が船からの空。同じ星が円の中心(真正面)へ寄る。',
    },
    {
      en: 'Press 0.99 c. Half of all stars now sit inside the dashed ring, and the readouts give γ and D ahead and behind.',
      ja: '「0.99 c」を押す。全部の星の半分が点線の輪の内側に入る。読み値が γ と前後の D を示す。',
    },
    {
      en: 'Press Sweep and watch the curves below: D and the number of stars ahead grow as β goes from 0 to 0.99.',
      ja: '「Sweep」を押して下の曲線を見る。β が 0 から 0.99 へ上がると、D と前方の星の数が増える。',
    },
  ],
};

/** Short notes the first time something new happens in the story (#108). @type {Record<string, Words>} */
export const FIRSTS = {
  hold: {
    en: 'Holding on the marker: stay still until the hold runs out.',
    ja: '目標の上で待機: 待ち時間が終わるまで止まっている。',
  },
  red: {
    en: 'The tank is in the red: every year here counts against the trip.',
    ja: '燃料が赤ゲージ: ここで過ごす年は旅の代償に数えられる。',
  },
  leak: {
    en: 'A leak: the tank loses fuel by itself. Burn less, coast more.',
    ja: '燃料の漏れ: 何もしなくても燃料が減る。噴射を控え、慣性で進む。',
  },
  rescue: {
    en: 'A rescue costs time and counts as a failure, but the trip goes on.',
    ja: '救助は時間がかかり失敗に数えられるが、旅は続く。',
  },
};
