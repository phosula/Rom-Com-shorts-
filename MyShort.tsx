import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type MyShortProps = {handle: string};

const AUDIO_CUES = [
  {file: 'male.mp3', atFrame: 0, clipStartSec: 0.0, clipEndSec: 4.95, rate: 1.0},
  {file: 'male.mp3', atFrame: 210, clipStartSec: 4.95, clipEndSec: 7.25, rate: 1.0},
  {file: 'male.mp3', atFrame: 300, clipStartSec: 7.25, clipEndSec: 12.15, rate: 1.12},
  {file: 'female.mp3', atFrame: 450, clipStartSec: 0.0, clipEndSec: 0.92, rate: 1.0},
  {file: 'male.mp3', atFrame: 510, clipStartSec: 12.15, clipEndSec: 17.80, rate: 1.08},
  {file: 'male.mp3', atFrame: 600, clipStartSec: 17.80, clipEndSec: 25.45, rate: 1.0},
  {file: 'male.mp3', atFrame: 900, clipStartSec: 25.45, clipEndSec: 30.25, rate: 1.0},
  {file: 'female.mp3', atFrame: 1140, clipStartSec: 0.92, clipEndSec: 2.50, rate: 1.0},
  {file: 'male.mp3', atFrame: 1440, clipStartSec: 30.25, clipEndSec: 36.20, rate: 1.0},
];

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

// ---------- captions: *word* is highlighted ----------
type Cap = [number, number, string, string];
const CAPS: Cap[] = [
  [0, 75, 'This girl has crashed into me', Y],
  [75, 150, '*EVERY* *DAY* for a week.', Y],
  [150, 210, 'Same hallway. Same *ribs*.', RED],
  [210, 300, "Only one explanation: she's *OBSESSED*.", PINK],
  [300, 400, 'Friday. I *intercept*.', CYAN],
  [400, 500, "Kevin's trying *not* *to* *laugh*.", Y],
  [500, 545, 'Her glasses *broke*. New ones: *2* *WEEKS*.', CYAN],
  [545, 600, "I wasn't her crush. I was *FURNITURE*.", Y],
  [600, 660, 'So Monday, I waited at the *doors*.', CYAN],
  [660, 750, 'For *TWO* *WEEKS* I walked her to class,', Y],
  [750, 840, 'read her the *board*,', CYAN],
  [840, 900, 'and let her hold my *SLEEVE*.', PINK],
  [900, 975, 'Then the new *glasses* came in.', CYAN],
  [975, 1050, 'She looked at me. *Properly*.', PINK],
  [1050, 1110, 'And then she took them *OFF*.', Y],
  [1430, 1520, 'A hopeless *romantic* on my life,', PINK],
  [1520, 1590, 'surrounded by *couples* all the time.', CYAN],
  [1590, 1650, 'I guess I should take it as a *sign*.', Y],
];

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cap = CAPS.find(([a, b]) => f >= a && f < b);
  if (!cap) return null;
  const [a, , text, color] = cap;
  return (
    <div style={{position: 'absolute', top: 190, left: 70, right: 70, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 18, rowGap: 8}}>
      {text.split(' ').map((w, i) => {
        const hot = w.includes('*');
        const s = spring({frame: f - a - i * 2, fps, config: {damping: 14, stiffness: 190, overshootClamping: true}});
        return (
          <span key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: hot ? 84 : 70, color: hot ? color : '#fff', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', transform: `scale(${0.6 + 0.4 * s})`, opacity: s, display: 'inline-block', lineHeight: 1.15}}>
            {w.replace(/\*/g, '')}
          </span>
        );
      })}
    </div>
  );
};

// ---------- characters ----------
type Eyes = 'normal' | 'squint' | 'happy' | 'wide' | 'closed';
type CharProps = {
  x: number; y: number; s?: number; rot?: number;
  who: 'me' | 'girl' | 'kevin';
  eyes?: Eyes; mouth?: 'flat' | 'smile' | 'open';
  blush?: boolean; sweat?: boolean; anger?: boolean; glasses?: boolean;
  armL?: number; armR?: number; walk?: number;
};
const LOOK = {
  me: {hair: '#2b2342', top: '#3b6fe0', leg: '#27304f'},
  girl: {hair: '#8a3f2b', top: '#f4f1ff', leg: '#b23a68'},
  kevin: {hair: '#e0a11b', top: '#2faa6e', leg: '#3a3a4a'},
};

const Glasses: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="rgba(190,240,255,.3)" stroke={INK} strokeWidth={10}>
    <circle cx={-55} cy={0} r={42} />
    <circle cx={55} cy={0} r={42} />
    <path d="M-13 -5 Q0 -18 13 -5" fill="none" />
  </g>
);

const Char: React.FC<CharProps> = ({x, y, s = 1, rot = 0, who, eyes = 'normal', mouth = 'flat', blush, sweat, anger, glasses, armL = 10, armR = -10, walk}) => {
  const c = LOOK[who];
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
      <rect x={-75} y={-185} width={62} height={185 - lift(1)} fill={c.leg} stroke={INK} strokeWidth={9} />
      <rect x={13} y={-185} width={62} height={185 - lift(-1)} fill={c.leg} stroke={INK} strokeWidth={9} />
      {who === 'girl' && <path d="M-100 -230 H100 L130 -130 H-130 Z" fill={c.leg} stroke={INK} strokeWidth={9} />}
      <rect x={-100} y={-395} width={200} height={215} rx={14} fill={c.top} stroke={INK} strokeWidth={9} />
      <rect x={100} y={-395} width={24} height={200} fill="rgba(0,0,0,.18)" />
      <g transform={`rotate(${armL} -105 -375)`}>
        <rect x={-155} y={-385} width={55} height={190} rx={12} fill={c.top} stroke={INK} strokeWidth={9} />
        <rect x={-150} y={-200} width={45} height={45} rx={12} fill="#ffd2b0" stroke={INK} strokeWidth={8} />
      </g>
      <g transform={`rotate(${armR} 105 -375)`}>
        <rect x={100} y={-385} width={55} height={190} rx={12} fill={c.top} stroke={INK} strokeWidth={9} />
        <rect x={105} y={-200} width={45} height={45} rx={12} fill="#ffd2b0" stroke={INK} strokeWidth={8} />
      </g>
      {who === 'girl' && <rect x={-160} y={-640} width={320} height={310} rx={60} fill={c.hair} stroke={INK} strokeWidth={9} />}
      <rect x={-135} y={-635} width={270} height={250} rx={46} fill="#ffd2b0" stroke={INK} strokeWidth={9} />
      <path d="M-145 -555 V-615 Q-145 -665 -90 -665 H95 Q145 -665 145 -610 V-550 L80 -590 L40 -555 L-10 -595 L-60 -555 Z" fill={c.hair} stroke={INK} strokeWidth={9} />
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

const Bubble: React.FC<{x: number; y: number; lines: string[]; at: number; until: number}> = ({x, y, lines, at, until}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at || f >= until) return null;
  const s = spring({frame: f - at, fps, config: {damping: 11}});
  const w = Math.max(...lines.map((l) => l.length)) * 30 + 80;
  const h = lines.length * 62 + 50;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-30 ${h / 2 - 5} L0 ${h / 2 + 55} L35 ${h / 2 - 5}`} fill="#fff" stroke={INK} strokeWidth={9} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={38} fill="#fff" stroke={INK} strokeWidth={9} />
      {lines.map((l, i) => (
        <text key={l} x={0} y={-h / 2 + 70 + i * 62} textAnchor="middle" fontFamily={FONT} fontSize={46} fill={INK}>{l}</text>
      ))}
    </g>
  );
};

const Sfx: React.FC<{text: string; x: number; y: number; at: number; dur?: number; color?: string}> = ({text, x, y, at, dur = 24, color = Y}) => {
  const f = useCurrentFrame();
  if (f < at || f >= at + dur) return null;
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontSize={110} fill={color} stroke={INK} strokeWidth={14} paintOrder="stroke" transform={`rotate(-9 ${x} ${y}) translate(${(seed(f) - 0.5) * 14} 0)`}>
      {text}
    </text>
  );
};

const Stage: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute'}}>{children}</svg>
);

// ---------- backgrounds ----------
const Hall: React.FC<{scroll?: number}> = ({scroll = 0}) => (
  <g>
    <rect width={1080} height={1920} fill="#b9d8d2" />
    {Array.from({length: 9}).map((_, i) => {
      const x = ((((i * 180 - scroll) % 1620) + 1620) % 1620) - 270;
      return (
        <g key={i} transform={`translate(${x} 620)`}>
          <rect width={170} height={720} fill={i % 2 ? '#4f8f99' : '#5aa1aa'} stroke={INK} strokeWidth={8} />
          <path d="M40 60 h90 M40 95 h90 M40 130 h90" stroke={INK} strokeWidth={9} />
          <rect x={130} y={330} width={16} height={60} fill={Y} />
        </g>
      );
    })}
    <rect y={1340} width={1080} height={580} fill="#e9c48f" />
    {[1430, 1560, 1730].map((y) => <path key={y} d={`M0 ${y} H1080`} stroke="#c79c68" strokeWidth={8} />)}
  </g>
);

const Books: React.FC<{t: number; variant?: number; cx?: number}> = ({t, variant = 0, cx = 540}) => (
  <g>
    {Array.from({length: 8}).map((_, i) => {
      const p = Math.min(t, 26);
      const k = i + variant * 17;
      const vx = (seed(k) - 0.5) * 38;
      const vy = -28 - seed(k + 9) * 24;
      const bx = cx + vx * p;
      const by = Math.min(1470 + seed(k + 3) * 120, 1050 + vy * p + 1.9 * p * p);
      return <rect key={i} x={bx - 55} y={by - 38} width={110} height={76} fill={[RED, Y, CYAN, PINK][i % 4]} stroke={INK} strokeWidth={8} transform={`rotate(${p * (vx + 4)} ${bx} ${by})`} />;
    })}
  </g>
);

// ---------- scene 1: collisions ----------
const Crash: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 120) {
    const hit = f >= 30;
    const fall = tw(f, 30, 42);
    const bolt = tw(f, 92, 118);
    return (
      <Stage>
        <g transform={hit && f < 45 ? `translate(${(seed(f) - 0.5) * 40} ${(seed(f + 1) - 0.5) * 40})` : undefined}>
          <Hall />
          <Char who="me" x={hit ? 540 - 230 * fall : 540} y={1500} rot={-70 * fall} eyes={hit ? 'wide' : 'normal'} mouth={hit ? 'open' : 'flat'} />
          <Char who="girl" x={f < 30 ? tw(f, 0, 30, 1250, 670) : f < 92 ? 670 + 190 * fall : 860 + 520 * bolt} y={1500} rot={f < 80 ? 65 * fall : 0} eyes={hit ? 'closed' : 'squint'} mouth="open" sweat={hit} />
          {hit && <Books t={f - 30} />}
          <Sfx text="CRASH!" x={540} y={760} at={30} color={RED} />
          <Bubble x={720} y={800} lines={['Sorry!']} at={70} until={105} />
        </g>
      </Stage>
    );
  }
  if (f < 210) {
    const i = Math.floor((f - 120) / 30);
    const t = (f - 120) % 30;
    const hit = t >= 9;
    const flip = i % 2 === 1;
    const dir = flip ? -1 : 1;
    const mx = (x: number) => (flip ? 1080 - x : x);
    const amp = hit ? Math.max(0, 1 - (t - 9) / 12) * 26 : 0;
    const dx = (seed(f) - 0.5) * 2 * amp;
    const dy = (seed(f + 50) - 0.5) * 2 * amp;
    const tilt = [3, -4, 4][i];
    return (
      <Stage>
        <g transform={`translate(${540 + dx} ${960 + dy}) rotate(${tilt}) scale(1.18) translate(-540 -960)`}>
          <Hall scroll={i * 90} />
          <Char who="me" x={mx(hit ? 620 : 500)} y={1500} s={0.85} rot={hit ? -68 * dir : 0} eyes={hit ? 'closed' : 'wide'} mouth="open" />
          <Char who="girl" x={mx(hit ? 780 + (t - 9) * 16 : 1200 - t * 60)} y={1500} rot={(hit ? 8 : -12) * dir} eyes="squint" mouth="open" />
          {hit && <Books t={t - 5} variant={i + 1} cx={[470, 640, 520][i]} />}
        </g>
        <Sfx text="BAM!" x={[540, 390, 690][i]} y={820} at={129 + i * 30} dur={16} color={RED} />
        <rect x={360} y={560} width={360} height={120} rx={24} fill={INK} />
        <text x={540} y={646} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={Y}>{['TUE', 'WED', 'THU'][i]}</text>
      </Stage>
    );
  }
  return (
    <Stage>
      <Hall />
      <Char who="me" x={540} y={1500} s={1.25} eyes="happy" mouth="smile" blush />
      {Array.from({length: 9}).map((_, i) => {
        const y = 1350 - (((f - 210) * (6 + seed(i) * 5) + seed(i + 2) * 700) % 800);
        return <path key={i} transform={`translate(${120 + seed(i + 5) * 840} ${y}) scale(${0.7 + seed(i)})`} d="M0 20 C-60 -20 -30 -70 0 -35 C30 -70 60 -20 0 20Z" fill={PINK} stroke={INK} strokeWidth={6} />;
      })}
    </Stage>
  );
};

// ---------- scene 2: confrontation ----------
const Confront: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = f < 410 ? 1 : tw(f, 410, 450, 1, 1.3);
  const girlX = tw(f, 300, 330, 1300, 720);
  return (
    <Stage>
      <g transform={`translate(540 1100) scale(${f < 500 ? zoom : 1}) translate(-540 -1100)`}>
        <Hall />
        <Char who="kevin" x={930} y={1390} s={0.75} eyes={f > 400 ? 'happy' : 'normal'} mouth={f > 400 ? 'smile' : 'flat'} sweat={f > 400} armR={-145} rot={f > 420 && f < 500 ? Math.sin(f * 1.6) * 3 : 0} />
        <Char who="me" x={320} y={1500} eyes={f < 430 ? 'normal' : 'wide'} sweat={f >= 430} armR={f < 400 ? -70 : -10} />
        <Char who="girl" x={f > 400 ? tw(f, 400, 430, 720, 630) : girlX} y={1500} eyes="squint" rot={f > 400 ? -7 : 0} />
      </g>
      <Bubble x={450} y={680} lines={['Look, if you want', 'to talk to me,', 'you can just say it.']} at={335} until={410} />
      <Bubble x={720} y={700} lines={['...Who are you?']} at={440} until={500} />
      {f >= 500 && (
        <g transform={`translate(0 ${tw(f, 500, 515, 1400, 0)})`}>
          <rect x={120} y={560} width={840} height={800} rx={50} fill="#fff" stroke={INK} strokeWidth={12} />
          <text x={540} y={660} textAnchor="middle" fontFamily={FONT} fontSize={46} fill={INK}>KEVIN (text)</text>
          <rect x={180} y={710} width={720} height={130} rx={40} fill="#dfe3ee" />
          <text x={540} y={792} textAnchor="middle" fontFamily={FONT} fontSize={46} fill={INK}>bro her glasses broke</text>
          <g transform="translate(360 1010) scale(2)">
            <Glasses x={0} y={0} />
            <path d="M50 -45 L40 -5 L68 10 L52 45" stroke={RED} strokeWidth={7} fill="none" />
          </g>
          <g transform="translate(750 1010)" opacity={0.45} stroke={INK} strokeLinecap="round">
            {[-60, -20, 20, 60].map((x) => <path key={x} d={`M${x} 20 V-90`} strokeWidth={34} />)}
            <path d="M-80 60 L-120 -10" strokeWidth={36} />
            <rect x={-78} y={0} width={156} height={130} rx={50} fill={INK} />
          </g>
          <text x={540} y={1240} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={RED}>{"can't see past her own hand"}</text>
        </g>
      )}
      <Sfx text="SCRATCH!" x={540} y={1520} at={440} color={CYAN} />
    </Stage>
  );
};

// ---------- scene 3: two weeks of guiding ----------
const School: React.FC<{open?: number}> = ({open = 0}) => (
  <g>
    <rect width={1080} height={1920} fill="#8fd3f4" />
    <rect x={60} y={520} width={960} height={840} fill="#d9785b" stroke={INK} strokeWidth={10} />
    {[120, 320, 660, 860].map((x) => [620, 860].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width={120} height={150} fill="#fff3b8" stroke={INK} strokeWidth={8} />))}
    <rect x={390} y={880} width={300} height={480} fill={INK} />
    <rect x={390} y={880} width={150 * (1 - open)} height={480} fill="#5aa1aa" stroke={INK} strokeWidth={8} />
    <rect x={540 + 150 * open} y={880} width={150 * (1 - open)} height={480} fill="#5aa1aa" stroke={INK} strokeWidth={8} />
    <rect y={1360} width={1080} height={560} fill="#9aa0ad" />
  </g>
);

const Guide: React.FC = () => {
  const f = useCurrentFrame();
  const step = ((f - 660) * Math.PI) / 10;
  const bob = Math.abs(Math.sin(f < 660 ? f / 6 : step)) * (f < 660 ? -18 : -26);
  if (f < 660) {
    return (
      <Stage>
        <School />
        <Char who="me" x={360} y={1540} eyes="normal" sweat />
        <Char who="girl" x={tw(f, 620, 655, 1300, 720)} y={1540 + bob} eyes="squint" />
      </Stage>
    );
  }
  const board = f >= 750 && f < 840;
  const drop = interpolate(f, [738, 750, 840, 852], [0, 90, 90, 0], clamp);
  const day = Math.min(14, 1 + Math.floor(tw(f, 660, 890, 0, 14)));
  return (
    <Stage>
      <Hall scroll={(f - 660) * 11} />
      {board && (
        <g>
          <rect x={130} y={480} width={820} height={420} fill="#2f6b4f" stroke="#8a5a2b" strokeWidth={26} />
          <text x={540} y={640} textAnchor="middle" fontFamily={FONT} fontSize={70} fill="#fff">HOMEWORK:</text>
          <text x={540} y={760} textAnchor="middle" fontFamily={FONT} fontSize={60} fill="#fff">page 42, all of it</text>
        </g>
      )}
      <Char who="me" x={410} y={1540 + drop + bob} walk={step} mouth={board ? 'open' : 'flat'} blush={f >= 825} armR={-45} />
      <Char who="girl" x={725} y={1540 + drop + bob} walk={step + Math.PI} eyes="squint" mouth="smile" armL={55} />
      <rect x={340} y={520 - drop * 1.36} width={400} height={66} rx={22} fill={INK} />
      <text x={540} y={570 - drop * 1.36} textAnchor="middle" fontFamily={FONT} fontSize={54} fill={Y}>DAY {day} / 14</text>
    </Stage>
  );
};

// ---------- scene 4: new glasses ----------
const NewGlasses: React.FC = () => {
  const f = useCurrentFrame();
  const off = f >= 1050;
  const gx = tw(f, 1080, 1110, 720, 620);
  const zoom = tw(f, 975, 1010, 1, 1.2) * tw(f, 1110, 1140, 1, 1.05);
  return (
    <Stage>
      <g transform={`translate(540 1150) scale(${zoom}) translate(-540 -1150)`}>
        <School open={tw(f, 900, 925)} />
        <Char who="me" x={340} y={1540} eyes={off ? 'wide' : 'normal'} blush={f >= 975} sweat={f >= 1110} />
        <Char who="girl" x={f < 1050 ? tw(f, 915, 950, 900, 750) : gx} y={1540} eyes={off ? 'normal' : 'wide'} mouth="smile" glasses={!off} blush={off} armL={f >= 1110 ? 55 : 10} />
        {off && <Glasses x={gx + 150} y={tw(f, 1050, 1070, 1035, 1330)} s={0.8} />}
      </g>
      <Sfx text="SHING!" x={780} y={700} at={955} color={CYAN} />
      <Sfx text="BA-DUM" x={540} y={680} at={1112} color={PINK} />
      <Bubble x={620} y={680} lines={['I still', "can't see anything."]} at={1125} until={1200} />
    </Stage>
  );
};

// ---------- scene 5: anime montage ----------
const Rays: React.FC<{a: string; b: string}> = ({a, b}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect width={1080} height={1920} fill={a} />
      {Array.from({length: 18}).map((_, i) => <path key={i} d="M540 960 L440 -700 L640 -700 Z" fill={b} opacity={0.45} transform={`rotate(${i * 20 + f * 0.35} 540 960)`} />)}
    </g>
  );
};

const Speed: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g stroke="#fff" opacity={0.75}>
      {Array.from({length: 36}).map((_, i) => {
        const r = 620 + seed(i + Math.floor(f / 3)) * 300;
        return <path key={i} d={`M${540 + r} 960 H1800`} strokeWidth={3 + seed(i) * 9} transform={`rotate(${i * 10} 540 960)`} />;
      })}
    </g>
  );
};

const Flares: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g style={{mixBlendMode: 'screen'}}>
      {Array.from({length: 22}).map((_, i) => (
        <circle key={i} cx={seed(i) * 1080} cy={(((seed(i + 30) * 1920 - f * (1 + seed(i) * 3)) % 1920) + 1920) % 1920} r={12 + seed(i + 7) * 55} fill={i % 3 ? '#ffd27a' : '#ff9ac4'} opacity={0.28 + 0.2 * Math.sin(f / 9 + i)} />
      ))}
    </g>
  );
};

const AnimeEye: React.FC<{x: number; open: number}> = ({x, open}) => (
  <g transform={`translate(${x} 960) scale(1 ${Math.max(0.06, open)})`}>
    <ellipse rx={220} ry={190} fill="#fff" />
    <ellipse rx={145} ry={180} fill="#7b2d8e" />
    <ellipse rx={80} ry={115} fill={INK} />
    <circle cx={60} cy={-75} r={48} fill="#fff" />
    <circle cx={-55} cy={80} r={22} fill="#fff" />
    <g transform="translate(0 100) scale(0.17)"><Char who="me" x={0} y={300} eyes="wide" blush /></g>
    <path d="M-250 -90 Q0 -280 250 -90 L285 -150" stroke={INK} strokeWidth={34} fill="none" />
  </g>
);

const Couple: React.FC<{x: number; y: number; s: number; color?: string}> = ({x, y, s, color = '#2a0f3d'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
    <circle cx={-80} cy={-430} r={85} />
    <path d="M-170 0 L-140 -340 H-20 L10 0 Z" />
    <circle cx={90} cy={-390} r={80} />
    <path d="M25 -430 Q190 -510 190 -270 L135 -300 Z M0 0 L45 -310 H135 L200 0 Z" />
    <path d="M-40 -260 L60 -220" stroke={color} strokeWidth={42} strokeLinecap="round" />
  </g>
);

const Anime: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f < 1215 ? tw(f, 1200, 1215, 1, 0) : f >= 1310 && f < 1325 ? tw(f, 1310, 1325, 1, 0) : f >= 1430 && f < 1445 ? tw(f, 1430, 1445, 1, 0) : 0;
  let shot: React.ReactNode;
  if (f < 1310) {
    shot = (
      <g>
        <Rays a="#ff8a5c" b="#ffe08a" />
        <g transform={`translate(540 980) rotate(-6) scale(${tw(f, 1200, 1310, 3.2, 4.1)})`}>
          <Glasses x={0} y={0} />
          {[-55, 55].map((x) => <path key={x} d={`M${x - 26} 14 L${x + 8} -30 M${x - 4} 22 L${x + 24} -12`} stroke="#fff" strokeWidth={6} opacity={0.9} />)}
        </g>
        <Speed />
      </g>
    );
  } else if (f < 1430) {
    const open = tw(f, 1320, 1350);
    shot = (
      <g>
        <Rays a="#3a1766" b="#ff5fa2" />
        <AnimeEye x={290} open={open} />
        <AnimeEye x={790} open={open} />
        <Speed />
      </g>
    );
  } else {
    const bench = f >= 1520;
    shot = (
      <g>
        <Rays a={bench ? '#4a2470' : '#ff6f91'} b={bench ? '#ff9a6b' : '#ffd27a'} />
        <circle cx={540} cy={1000} r={330} fill="#fff0c2" />
        <rect y={1450} width={1080} height={470} fill="#2a0f3d" />
        {bench ? (
          <g>
            <Couple x={190} y={1450} s={0.8} />
            <Couple x={910} y={1450} s={0.8} />
            <rect x={380} y={1390} width={320} height={35} fill="#2a0f3d" />
            <Char who="me" x={540} y={1500} s={0.65} eyes="closed" sweat />
          </g>
        ) : (
          <Couple x={540} y={1460} s={tw(f, 1430, 1520, 1.35, 1.55)} />
        )}
        {Array.from({length: 26}).map((_, i) => <ellipse key={i} cx={(seed(i) * 1300 + f * 5) % 1180 - 50} cy={(seed(i + 4) * 1900 + f * (4 + seed(i) * 4)) % 1920} rx={18} ry={9} fill="#ffc1da" />)}
      </g>
    );
  }
  return (
    <Stage>
      {shot}
      <Flares />
      <rect width={1080} height={1920} fill="#fff" opacity={flash} />
    </Stage>
  );
};

// ---------- end card ----------
const EndCard: React.FC<MyShortProps> = ({handle}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 1655, fps, config: {damping: 13}});
  const typed = handle.slice(0, Math.floor(tw(f, 1665, 1705, 0, handle.length)));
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

export const MyShort: React.FC<MyShortProps> = ({handle}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: INK, overflow: 'hidden'}}>
      {f >= 1650 ? (
        <EndCard handle={handle} />
      ) : (
        <>
          {f < 300 ? <Crash /> : f < 600 ? <Confront /> : f < 900 ? <Guide /> : f < 1200 ? <NewGlasses /> : <Anime />}
          <Captions />
        </>
      )}
      {AUDIO_CUES.map((cue, i) => (
        <Sequence key={i} from={cue.atFrame} durationInFrames={Math.ceil(((cue.clipEndSec - cue.clipStartSec) / cue.rate) * 30) + 4}>
          <Audio src={staticFile(cue.file)} startFrom={Math.round(cue.clipStartSec * 30)} endAt={Math.round(cue.clipEndSec * 30)} playbackRate={cue.rate} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
