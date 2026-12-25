import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type MyShortProps = {handle: string};

const INK = '#1b1530';
const Y = '#ffe14d';
const PINK = '#ff5fa2';
const CYAN = '#4de8ff';
const RED = '#ff4d4d';
const FONT = '"Arial Black", "Arial", sans-serif';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const tw = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const seed = (i: number) => {
  const x = Math.sin(i * 91.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- characters ----------
type Eyes = 'normal' | 'squint' | 'happy' | 'wide' | 'closed';
type CharProps = {
  x: number; y: number; s?: number; rot?: number;
  who: 'me' | 'sam' | 'dev';
  dress?: boolean;
  sword?: boolean;
  eyes?: Eyes; mouth?: 'flat' | 'smile' | 'open';
  blush?: boolean; sweat?: boolean; anger?: boolean; glasses?: boolean;
  armL?: number; armR?: number; walk?: number;
};
const LOOK = {
  me: {hair: '#2b2342', top: '#3b6fe0', leg: '#27304f'},
  sam: {hair: '#8a3f2b', top: '#f59e0b', leg: '#3a3a4a'},
  dev: {hair: '#111827', top: '#2faa6e', leg: '#3a3a4a'},
};

const Glasses: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="rgba(190,240,255,.3)" stroke={INK} strokeWidth={10}>
    <circle cx={-55} cy={0} r={42} />
    <circle cx={55} cy={0} r={42} />
    <path d="M-13 -5 Q0 -18 13 -5" fill="none" />
  </g>
);

const Char: React.FC<CharProps> = ({x, y, s = 1, rot = 0, who, eyes = 'normal', mouth = 'flat', blush, sweat, anger, glasses, armL = 10, armR = -10, walk, sword, dress}) => {
  const c = dress ? {hair: LOOK[who].hair, top: '#fb7ab8', leg: '#fb7ab8'} : LOOK[who];
  const eye = (cx: number) => {
    if (eyes === 'squint') return <path d={`M${cx - 26} -505 h52`} stroke={INK} strokeWidth={12} />;
    if (eyes === 'happy') return <path d={`M${cx - 25} -495 q25 -34 50 0`} stroke={INK} strokeWidth={11} fill="none" />;
    if (eyes === 'closed') return <path d={`M${cx - 25} -510 q25 26 50 0`} stroke={INK} strokeWidth={11} fill="none" />;
    const r = eyes === 'wide' ? 30 : 21;
    return (
      <g>
        <ellipse cx={cx} cy={-505} rx={r} ry={r * 1.25} fill={INK} />
        <circle cx={cx + 7} cy={-515} r={r / 3} fill="#fff" />
      </g>
    );
  };
  const lift = (side: number) => (walk === undefined ? 0 : Math.max(0, Math.sin(walk) * side) * 38);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} strokeLinejoin="round">
      <rect x={-75} y={-185} width={62} height={185 - lift(1)} fill={c.leg} stroke={INK} strokeWidth={11} />
      <rect x={13} y={-185} width={62} height={185 - lift(-1)} fill={c.leg} stroke={INK} strokeWidth={11} />
      {dress && <path d="M-100 -230 H100 L130 -130 H-130 Z" fill={c.leg} stroke={INK} strokeWidth={11} />}
      <rect x={-100} y={-395} width={200} height={215} rx={14} fill={c.top} stroke={INK} strokeWidth={11} />
      <rect x={100} y={-395} width={24} height={200} fill="rgba(0,0,0,.18)" />
      <g transform={`rotate(${armL} -105 -375)`}>
        <rect x={-155} y={-385} width={55} height={190} rx={12} fill={c.top} stroke={INK} strokeWidth={11} />
        <rect x={-150} y={-200} width={45} height={45} rx={12} fill="#ffd2b0" stroke={INK} strokeWidth={8} />
      </g>
      <g transform={`rotate(${armR} 105 -375)`}>
        <rect x={100} y={-385} width={55} height={190} rx={12} fill={c.top} stroke={INK} strokeWidth={11} />
        <rect x={105} y={-200} width={45} height={45} rx={12} fill="#ffd2b0" stroke={INK} strokeWidth={8} />
        {sword && (
          <g fill="#c98a45" stroke={INK} strokeWidth={8}>
            <rect x={115} y={-165} width={26} height={250} rx={12} />
            <rect x={88} y={-160} width={80} height={22} rx={8} />
          </g>
        )}
      </g>
      {dress && <rect x={-160} y={-640} width={320} height={310} rx={60} fill={c.hair} stroke={INK} strokeWidth={11} />}
      <rect x={-135} y={-635} width={270} height={250} rx={46} fill="#ffd2b0" stroke={INK} strokeWidth={11} />
      <path d="M-145 -555 V-615 Q-145 -665 -90 -665 H95 Q145 -665 145 -610 V-550 L80 -590 L40 -555 L-10 -595 L-60 -555 Z" fill={c.hair} stroke={INK} strokeWidth={11} />
      {eye(-55)}
      {eye(55)}
      {mouth === 'smile' && <path d="M-38 -440 q38 38 76 0" stroke={INK} strokeWidth={10} fill="none" />}
      {mouth === 'flat' && <path d="M-28 -432 h56" stroke={INK} strokeWidth={10} />}
      {mouth === 'open' && <ellipse cx={0} cy={-428} rx={27} ry={33} fill="#7a1f3d" stroke={INK} strokeWidth={8} />}
      {blush && [-92, 92].map((cx) => <ellipse key={cx} cx={cx} cy={-453} rx={32} ry={17} fill={PINK} opacity={0.75} />)}
      {sweat && <path d="M160 -610 q34 55 0 70 q-34 -15 0 -70" fill={CYAN} stroke={INK} strokeWidth={7} />}
      {anger && <path d="M95 -690 q30 25 0 50 M160 -690 q-30 25 0 50 M102 -697 q25 30 50 0 M102 -633 q25 -30 50 0" stroke={RED} strokeWidth={11} fill="none" />}
      {glasses && <Glasses x={0} y={-505} />}
    </g>
  );
};

// ---------- captions: *word* is the highlighted keyword ----------
const CAPTIONS: string[] = [
  "My best *friend*", "has *beaten* me", "at arm *wrestling*", "since *first* grade.",
  "*Today* she walked", "into *class*", "in a *pink* dress.",
  "The whole *room*", "went dead *silent.*", "I *panicked*", "and asked if", "she lost a *bet.*", "She *kicked* my chair.",
  "At *lunch* she", "handed me a *bento*", "with a *ketchup*", "*heart* on top.", "I asked *who*", "she was *trying*", "to *poison.*",
  "*After* school", "she told me", "to carry her *bag.*", "I *reminded* her", "she once *threw* me", "in a *pool* for fun.",
  "She *turned*", "bright *red*", "and *yelled,*", "I'm a *girl,*", "you *idiot.*",
  "I *smiled* and said,", "*why* do you think", "I let you *win*", "every arm *wrestle?*",
  "She *punched* my arm", "like *always...*", "then grabbed my *hand*", "like *never.*",
];
const HOT = ['#4ADE80', '#FB7185', '#FACC15'];
const END_CARD_FRAMES = 60;

// screen time follows length: one unit per character, plus a pause for punctuation
const weight = (chunk: string) => {
  const t = chunk.replace(/\*/g, '');
  const pause = t.endsWith('...') ? 8 : /[.?]$/.test(t) ? 6 : t.endsWith(',') ? 3 : 0;
  return t.length + pause;
};
const TOTAL_WEIGHT = CAPTIONS.reduce((sum, c) => sum + weight(c), 0);
const DELAY = 16; // shared by captions and scenes
const HOLD = 6; // the previous scene lingers this long on scenes 2-7

const timeline = (voiceEnd: number) => {
  let used = 0;
  return CAPTIONS.map((text) => {
    const from = Math.round((used / TOTAL_WEIGHT) * voiceEnd);
    used += weight(text);
    return {text, from, to: Math.round((used / TOTAL_WEIGHT) * voiceEnd)};
  });
};

// opening caption chunk of scenes 2-7
const OPENERS = ['The whole room', 'At lunch she', 'After school', 'She turned', 'I smiled and said,', 'She punched my arm'];
const sceneRanges = (voiceEnd: number): [number, number][] => {
  const chunks = timeline(voiceEnd);
  const startOf = (line: string) => chunks.find((c) => c.text.replace(/\*/g, '') === line)!.from;
  const starts = [0, ...OPENERS.map((line) => startOf(line) + HOLD)];
  return starts.map((start, i) => [start, starts[i + 1] ?? voiceEnd]);
};

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const VOICE_END_FRAME = durationInFrames - END_CARD_FRAMES;
  if (frame >= VOICE_END_FRAME) return null;
  const captionFrame = Math.max(0, frame - DELAY); // frame - 16

  const chunks = timeline(VOICE_END_FRAME);
  const n = chunks.findIndex((c) => captionFrame >= c.from && captionFrame < c.to);
  if (n < 0) return null;
  const {from} = chunks[n];

  const s = spring({frame: captionFrame - from, fps, config: {damping: 13, stiffness: 220, overshootClamping: true}});
  return (
    <div style={{position: 'absolute', top: '54%', left: 60, right: 60, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 22, rowGap: 6, transform: `scale(${0.75 + 0.25 * s})`, textTransform: 'uppercase'}}>
      {CAPTIONS[n].split(' ').map((w, i) => (
        <span key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: 82, lineHeight: 1.15, color: w.includes('*') ? HOT[n % 3] : '#fff', WebkitTextStroke: '18px #000', paintOrder: 'stroke fill'}}>
          {w.replace(/\*/g, '')}
        </span>
      ))}
    </div>
  );
};

// ---------- sets (drawn oversized so zooms never show an edge) ----------
const FEET = 1340;
const Bg: React.FC<{sky: string; floor: string}> = ({sky, floor}) => (
  <g>
    <rect x={-1000} y={-1000} width={3080} height={2150} fill={sky} />
    <rect x={-1000} y={1150} width={3080} height={1800} fill={floor} stroke={INK} strokeWidth={8} />
  </g>
);

const Classroom = () => (
  <g>
    <Bg sky="#bfe9ff" floor="#f2cf98" />
    <rect x={160} y={300} width={760} height={340} fill="#2f8b63" stroke="#8a5a2b" strokeWidth={24} />
    {[-200, 1020].map((x) => <rect key={x} x={x} y={330} width={220} height={420} fill="#fff6c9" stroke={INK} strokeWidth={12} />)}
  </g>
);

// drop: -1 = Sam's hand pinned, 0 = level, 1 = narrator's hand pinned
const Wrestle: React.FC<{drop: number; smirk?: boolean}> = ({drop, smirk}) => (
  <g>
    <Char who="me" x={320} y={FEET} eyes={smirk ? 'happy' : 'wide'} mouth={smirk ? 'smile' : 'open'} sweat={!smirk} armR={-95} />
    <Char who="sam" x={760} y={FEET} eyes={smirk ? 'wide' : 'happy'} mouth="smile" armL={95} />
    <rect x={180} y={1030} width={720} height={60} rx={12} fill="#b7793f" stroke={INK} strokeWidth={11} />
    <path d={`M430 1030 L${540 - drop * 90} ${920 + Math.abs(drop) * 80} L650 1030`} fill="none" stroke="#ffd2b0" strokeWidth={52} strokeLinecap="round" />
    <circle cx={540 - drop * 90} cy={920 + Math.abs(drop) * 80} r={48} fill="#ffd2b0" stroke={INK} strokeWidth={11} />
  </g>
);

const Heart: React.FC<{x: number; y: number; s: number; fill: string}> = ({x, y, s, fill}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 30 C-70 -15 -35 -70 0 -30 C35 -70 70 -15 0 30Z" fill={fill} stroke={INK} strokeWidth={5} />
);

type Pt = [number, number];
type Shot = {art: React.ReactNode; left: Pt; right: Pt; prop: Pt};
const face = (x: number, s = 1): Pt => [x, FEET - 505 * s];

// ---------- scenes: t is frames since the scene began ----------
const scenes: ((t: number, raw: number) => Shot)[] = [
  (t, raw) =>
    t < 95
      ? {art: <g><Classroom /><Wrestle drop={tw(raw, 2, 8, 0, 1)} /></g>, left: face(320), right: face(760), prop: [620, 970]}
      : {
          art: (
            <g>
              <Classroom />
              <rect x={350} y={520} width={380} height={830} fill="#fff6c9" stroke="#8a5a2b" strokeWidth={30} />
              <Char who="dev" x={140} y={FEET} eyes="wide" mouth="open" />
              <Char who="sam" x={tw(t, 95, 120, 660, 540)} y={FEET} dress blush mouth="smile" />
              {[[360, 700], [760, 620], [730, 1000], [330, 980]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) scale(${1 + Math.sin(t / 3 + i) * 0.4})`} d="M0 -45 L12 -12 L45 0 L12 12 L0 45 L-12 12 L-45 0 L-12 -12Z" fill="#FACC15" stroke={INK} strokeWidth={6} />)}
            </g>
          ),
          left: face(140), right: face(540), prop: [540, 960],
        },
  (t) => {
    const k = tw(t, 70, 95);
    return {
      art: (
        <g>
          <Classroom />
          <Char who="dev" x={920} y={FEET} s={0.75} eyes="wide" mouth="open" sweat />
          <g transform={`translate(${-190 * k} ${-Math.sin(k * Math.PI) * 180}) rotate(${-35 * k} 320 ${FEET})`}>
            <rect x={200} y={1060} width={40} height={290} fill="#8a5a2b" stroke={INK} strokeWidth={11} />
            <rect x={200} y={1190} width={240} height={45} fill="#b7793f" stroke={INK} strokeWidth={11} />
            <Char who="me" x={320} y={FEET} s={0.9} eyes="wide" mouth="open" sweat />
          </g>
          <Char who="sam" x={tw(t, 55, 70, 760, 620)} y={FEET} dress anger blush rot={t >= 68 && t < 88 ? -12 : 0} />
        </g>
      ),
      left: face(320 - 190 * k, 0.9), right: face(620), prop: [360, 1180],
    };
  },
  (t) => ({
    art: (
      <g>
        <Bg sky="#8fd8ff" floor="#c9ccd8" />
        {Array.from({length: 22}).map((_, i) => <path key={i} d={`M${-200 + i * 70} 900 V1150`} stroke="#7a8199" strokeWidth={12} />)}
        <path d="M-300 900 H1400" stroke="#7a8199" strokeWidth={18} />
        <rect x={130} y={1190} width={820} height={60} fill="#b7793f" stroke={INK} strokeWidth={11} />
        <Char who="me" x={270} y={FEET} eyes={t > 60 ? 'wide' : 'normal'} sweat={t > 60} />
        <Char who="sam" x={810} y={FEET} dress blush mouth="smile" armL={80} />
        <rect x={420} y={880} width={260} height={190} rx={28} fill="#1f2937" stroke={INK} strokeWidth={11} />
        <rect x={440} y={900} width={220} height={150} rx={14} fill="#fff" />
        <Heart x={550} y={985} s={1.5 + Math.sin(t / 6) * 0.08} fill="#ef1d2f" />
      </g>
    ),
    left: face(270), right: face(810), prop: [550, 975],
  }),
  (t) =>
    t < 85
      ? {
          art: (
            <g>
              <Bg sky="#ffd9a0" floor="#b9bfcc" />
              <circle cx={880} cy={430} r={110} fill="#fff3b8" />
              <Char who="me" x={300} y={FEET} eyes="squint" walk={t / 4} />
              <Char who="sam" x={750} y={FEET} dress blush armL={85} walk={t / 4 + 3} />
              <rect x={455} y={990} width={150} height={150} rx={28} fill="#7c3aed" stroke={INK} strokeWidth={11} />
              <path d="M490 990 q40 -70 80 0" fill="none" stroke={INK} strokeWidth={11} />
            </g>
          ),
          left: face(300), right: face(750), prop: [530, 1050],
        }
      : {
          art: (
            <g>
              <Bg sky="#aee9ff" floor="#f4f1e8" />
              <rect x={-60} y={1000} width={760} height={420} rx={50} fill="#35c6f4" stroke={INK} strokeWidth={14} />
              <Char who="sam" x={880} y={FEET} mouth="smile" eyes="happy" armL={120} />
              <Char who="me" x={tw(t, 85, 105, 700, 450)} y={tw(t, 85, 105, 900, 1300)} s={0.75} rot={tw(t, 85, 105, 0, -70)} eyes="wide" mouth="open" />
              {t >= 105 && Array.from({length: 18}).map((_, i) => <circle key={i} cx={230 + (seed(i) - 0.5) * (t - 100) * 18} cy={1020 - Math.sin(Math.min(1, (t - 105) / 30) * Math.PI) * seed(i + 4) * 380} r={14 + seed(i + 8) * 22} fill="#fff" stroke="#35c6f4" strokeWidth={8} />)}
            </g>
          ),
          left: [230, 1160], right: face(880), prop: [300, 1100],
        },
  (t) => ({
    art: (
      <g>
        <Bg sky="#ff9fb8" floor="#ffd3de" />
        {Array.from({length: 24}).map((_, i) => <path key={i} d="M430 760 L1800 700 L1800 820 Z" fill="#fff" opacity={0.3} transform={`rotate(${i * 15 + t} 430 760)`} />)}
        <Char who="dev" x={900} y={FEET} s={0.7} eyes="happy" mouth="open" />
        <Char who="sam" x={430 + Math.sin(t) * 5} y={1500} s={1.3} dress blush anger eyes="closed" mouth="open" />
      </g>
    ),
    left: [430, 830], right: face(900, 0.7), prop: [500, 740],
  }),
  (t) => ({
    art: <g><Classroom /><Wrestle drop={tw(t, 80, 100, 0, 1)} smirk={t < 80 || t > 100} /></g>,
    left: face(320), right: face(760), prop: [460, 970],
  }),
  (t) =>
    t < 45
      ? {
          art: (
            <g>
              <Bg sky="#bfe9ff" floor="#b9bfcc" />
              <Char who="me" x={tw(t, 10, 18, 380, 300)} y={FEET} rot={tw(t, 10, 18, 0, -10)} eyes="closed" mouth="open" />
              <Char who="sam" x={tw(t, 0, 10, 800, 640)} y={FEET} dress mouth="smile" armL={t >= 8 ? 100 : 20} />
            </g>
          ),
          left: face(300), right: face(640), prop: [440, 960],
        }
      : {
          art: (
            <g>
              <rect x={-1000} y={-1000} width={3080} height={3920} fill="#ffc2dc" />
              {Array.from({length: 24}).map((_, i) => <path key={i} d="M540 820 L2200 700 L2200 940 Z" fill="#ffe29a" transform={`rotate(${i * 15 + t * 0.6} 540 820)`} />)}
              <circle cx={540} cy={820} r={390 + Math.sin(t / 6) * 20} fill="#fff4d6" opacity={0.9} />
              <Char who="me" x={360} y={FEET} eyes="happy" mouth="smile" blush armR={-48} />
              <Char who="sam" x={720} y={FEET} dress eyes="happy" mouth="smile" blush armL={48} />
              <circle cx={540} cy={1100} r={44} fill="#ffd2b0" stroke={INK} strokeWidth={11} />
              {Array.from({length: 10}).map((_, i) => <Heart key={i} x={100 + seed(i) * 880} y={1100 - ((t * (4 + seed(i + 2) * 5) + seed(i + 5) * 800) % 800)} s={0.5 + seed(i) * 0.6} fill="#FB7185" />)}
              <rect x={30} y={30} width={1020} height={1860} rx={40} fill="none" stroke="#FACC15" strokeWidth={20} />
            </g>
          ),
          left: face(360), right: face(720), prop: [540, 1090],
        },
];

// ---------- camera: wide -> left face -> right face -> prop, a cut every 35-45 frames ----------
const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const voiceEnd = useVideoConfig().durationInFrames - END_CARD_FRAMES;
  const sceneFrame = Math.max(0, frame - DELAY); // frame - 16
  const ranges = sceneRanges(voiceEnd);
  const i = ranges.findIndex(([a, b]) => sceneFrame >= a && sceneFrame < b);
  if (frame >= voiceEnd || i < 0) return null;
  const [a, b] = ranges[i];
  const t = sceneFrame - a;
  const len = (b - a) / Math.max(1, Math.round((b - a) / 39));
  const shot = Math.floor(t / len);
  const p = (t - shot * len) / len;
  const sc = scenes[i](t, frame);
  const kind = shot % 4;
  const [fx, fy] = kind === 1 ? sc.left : kind === 2 ? sc.right : kind === 3 ? sc.prop : [540, 960];
  const z = [1, 1.9, 1.9, 2.3][kind] * (1 + 0.08 * p);
  const ty = kind === 0 ? 960 : 720;
  return (
    <Stage>
      <g transform={`translate(540 ${ty}) scale(${z}) translate(${-fx} ${-fy})`}>{sc.art}</g>
    </Stage>
  );
};

const Stage: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute'}}>{children}</svg>
);

// [scene index, frames into that scene, word, color]
const SFX: [number, number, string, string][] = [
  [1, 70, 'THWACK!', '#FB7185'],
  [0, 95, 'SPARKLE!', '#FACC15'],
  [3, 105, 'SPLASH!', '#4ADE80'],
  [6, 10, 'POW!', '#FB7185'],
];

const Sfx: React.FC = () => {
  const f = useCurrentFrame();
  const voiceEnd = useVideoConfig().durationInFrames - END_CARD_FRAMES;
  if (f >= voiceEnd) return null;
  const ranges = sceneRanges(voiceEnd);
  const words: [number, string, string][] = [
    [4, 'POW!', '#FB7185'], // with thud.mp3
    ...SFX.map(([i, offset, word, tint]): [number, string, string] => [ranges[i][0] + offset + DELAY, word, tint]),
  ];
  const hit = words.find(([at]) => f >= at && f < at + 24);
  if (!hit) return null;
  const [, text, color] = hit;
  return (
    <Stage>
      <text x={540} y={400} textAnchor="middle" fontFamily={FONT} fontSize={140} fill={color} stroke={INK} strokeWidth={20} paintOrder="stroke" transform={`rotate(${-8 + (seed(f) - 0.5) * 5} 540 400)`}>{text}</text>
    </Stage>
  );
};

// ---------- end card ----------
const EndCard: React.FC<MyShortProps> = ({handle}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 13}});
  const typed = handle.slice(0, Math.floor(tw(f, 8, 36, 0, handle.length)));
  const size = Math.min(58, 1050 / Math.max(handle.length, 1));
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Stage>
        <g transform={`translate(540 960) scale(${s})`}>
          <rect x={-450} y={-80} width={900} height={160} rx={80} fill="#fff" />
          <circle cx={-355} cy={-8} r={33} fill="none" stroke={INK} strokeWidth={12} />
          <path d="M-332 17 L-300 50" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <text x={-265} y={size / 3} fontFamily={FONT} fontSize={size} fill={INK}>
            {typed}
            <tspan fill={PINK} opacity={Math.floor(f / 10) % 2}>|</tspan>
          </text>
        </g>
      </Stage>
    </AbsoluteFill>
  );
};

export const MyShort: React.FC<MyShortProps> = ({handle}) => (
  <AbsoluteFill style={{backgroundColor: INK, overflow: 'hidden'}}>
    <Camera />
    <Sfx />
    <Captions />
    <Sequence from={useVideoConfig().durationInFrames - END_CARD_FRAMES} durationInFrames={END_CARD_FRAMES}>
      <EndCard handle={handle} />
    </Sequence>
    <Audio src={staticFile('male.mp3')} />
    <Sequence from={4} durationInFrames={18}>
      <Audio src={staticFile('thud.mp3')} volume={0.45} />
    </Sequence>
  </AbsoluteFill>
);
