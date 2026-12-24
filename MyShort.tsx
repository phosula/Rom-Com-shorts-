import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type MyShortProps = {handle: string};

// scene boundaries in frames; the last value is where the end card starts
const CUTS = [0, 126, 360, 516, 672, 846, 1116, 1275, 1416, 1626, 1746, 1884];
const CARD_FRAMES = 51;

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

// ---------- captions: word-for-word voiceover, absolute frames; *word* is highlighted ----------
type Cap = [number, number, string, string];
const CAPS: Cap[] = [
  [0, 39, "At *two* *a.m.,* the smallest,", Y],
  [39, 80, "*scariest* girl in school broke", Y],
  [80, 126, "into my room with a wooden *sword.*", Y],
  [126, 164, "*Asuka* once made our", CYAN],
  [164, 198, "P.E. teacher *cry.*", CYAN],
  [198, 238, "A *love* *letter* meant for my", PINK],
  [238, 288, "best friend *Kenji* landed in my bag.", PINK],
  [288, 360, "Read it, and you're *dead.*", RED],
  [360, 406, "*Deal:* help her land Kenji", Y],
  [406, 451, "by Friday's *seven* *p.m.*", Y],
  [451, 516, "Christmas party, and I keep my *ribs.*", Y],
  [516, 560, "Monday's *draft:* Dear Kenji,", CYAN],
  [560, 612, "I love your stupid *spiky* *hair.*", CYAN],
  [612, 672, "Problem: Kenji is *bald.*", CYAN],
  [672, 718, "Tuesday's *rehearsal:* she grabs", PINK],
  [718, 762, "my hands, yells I *like* *you,*", PINK],
  [762, 846, "*punches* my arm, and turns bright *red.*", RED],
  [846, 910, "Wednesday she trips *eleven* times.", Y],
  [910, 948, "I *catch* all eleven.", Y],
  [948, 1003, "The letter gets suspiciously *specific:*", PINK],
  [1003, 1038, "catches me when I *fall,*", PINK],
  [1038, 1116, "best *fried* *rice* in the world.", RED],
  [1116, 1158, "Friday, Kenji reads it *aloud*", CYAN],
  [1158, 1215, "to the whole hall, *blinks,* and goes...", CYAN],
  [1215, 1275, "mate, I'm *bald.*", CYAN],
  [1275, 1344, "Asuka bolts into the *snow.*", CYAN],
  [1344, 1381, "Across the street she yells,", PINK],
  [1381, 1416, "it was *you,* you *idiot.*", PINK],
  [1416, 1468, "I shout back. She sprints over,", Y],
  [1468, 1514, "trips a *forty-first* time,", Y],
  [1514, 1550, "and I *shove* us both", Y],
  [1550, 1590, "into a snowbank right as", Y],
  [1590, 1626, "a *truck* roars past.", Y],
  [1626, 1687, "She lands on top of me, *laughs...*", PINK],
  [1687, 1746, "then *punches* me for pushing her.", PINK],
  [1746, 1791, "Now she climbs through my *window*", PINK],
  [1791, 1824, "for *dinner* every night.", PINK],
  [1824, 1858, "Last night, she brought", RED],
  [1858, 1884, "the *sword* again.", RED],
];

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const captionFrame = Math.max(0, frame - 12);
  const f = captionFrame;
  const cap = CAPS.find(([from, to]) => f >= from && f < to);
  if (!cap) return null;
  const [a, , text, color] = cap;
  return (
    <div style={{position: 'absolute', top: 190, left: 70, right: 70, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 18, rowGap: 8}}>
      {text.split(' ').map((w, i) => {
        const hot = w.includes('*');
        const s = spring({frame: f - a - i * 2, fps, config: {damping: 14, stiffness: 190, overshootClamping: true}});
        return (
          <span key={`${a}-${i}`} style={{fontFamily: FONT, fontWeight: 900, fontSize: hot ? 84 : 70, color: hot ? color : '#fff', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', transform: `scale(${0.6 + 0.4 * s})`, opacity: s, display: 'inline-block', lineHeight: 1.15}}>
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
  who: 'me' | 'asuka' | 'kenji';
  sword?: boolean;
  eyes?: Eyes; mouth?: 'flat' | 'smile' | 'open';
  blush?: boolean; sweat?: boolean; anger?: boolean; glasses?: boolean;
  armL?: number; armR?: number; walk?: number;
};
const LOOK = {
  me: {hair: '#2b2342', top: '#3b6fe0', leg: '#27304f'},
  asuka: {hair: '#8a3f2b', top: '#f4f1ff', leg: '#b23a68'},
  kenji: {hair: '#ffd2b0', top: '#2faa6e', leg: '#3a3a4a'},
};

const Glasses: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="rgba(190,240,255,.3)" stroke={INK} strokeWidth={10}>
    <circle cx={-55} cy={0} r={42} />
    <circle cx={55} cy={0} r={42} />
    <path d="M-13 -5 Q0 -18 13 -5" fill="none" />
  </g>
);

const Char: React.FC<CharProps> = ({x, y, s = 1, rot = 0, who, eyes = 'normal', mouth = 'flat', blush, sweat, anger, glasses, armL = 10, armR = -10, walk, sword}) => {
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
      {who === 'asuka' && <path d="M-100 -230 H100 L130 -130 H-130 Z" fill={c.leg} stroke={INK} strokeWidth={9} />}
      <rect x={-100} y={-395} width={200} height={215} rx={14} fill={c.top} stroke={INK} strokeWidth={9} />
      <rect x={100} y={-395} width={24} height={200} fill="rgba(0,0,0,.18)" />
      <g transform={`rotate(${armL} -105 -375)`}>
        <rect x={-155} y={-385} width={55} height={190} rx={12} fill={c.top} stroke={INK} strokeWidth={9} />
        <rect x={-150} y={-200} width={45} height={45} rx={12} fill="#ffd2b0" stroke={INK} strokeWidth={8} />
      </g>
      <g transform={`rotate(${armR} 105 -375)`}>
        <rect x={100} y={-385} width={55} height={190} rx={12} fill={c.top} stroke={INK} strokeWidth={9} />
        <rect x={105} y={-200} width={45} height={45} rx={12} fill="#ffd2b0" stroke={INK} strokeWidth={8} />
        {sword && (
          <g fill="#c98a45" stroke={INK} strokeWidth={8}>
            <rect x={115} y={-165} width={26} height={250} rx={12} />
            <rect x={88} y={-160} width={80} height={22} rx={8} />
          </g>
        )}
      </g>
      {who === 'asuka' && <rect x={-160} y={-640} width={320} height={310} rx={60} fill={c.hair} stroke={INK} strokeWidth={9} />}
      <rect x={-135} y={-635} width={270} height={250} rx={46} fill="#ffd2b0" stroke={INK} strokeWidth={9} />
      {who === 'kenji' ? (
        <ellipse cx={-55} cy={-600} rx={38} ry={15} fill="#fff" transform="rotate(-20 -55 -600)" />
      ) : (
        <path d="M-145 -555 V-615 Q-145 -665 -90 -665 H95 Q145 -665 145 -610 V-550 L80 -590 L40 -555 L-10 -595 L-60 -555 Z" fill={c.hair} stroke={INK} strokeWidth={9} />
      )}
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

const Bedroom: React.FC<{night?: boolean}> = ({night}) => (
  <g>
    <rect width={1080} height={1920} fill={night ? '#2b2a5c' : '#e8b98f'} />
    <rect x={620} y={520} width={340} height={420} fill={night ? '#101338' : '#38416e'} stroke={INK} strokeWidth={16} />
    <circle cx={860} cy={620} r={55} fill="#fff3b8" />
    <path d="M790 520 V940 M620 730 H960" stroke={INK} strokeWidth={10} />
    <rect y={1450} width={1080} height={470} fill={night ? '#1d1a3d' : '#a8724a'} />
  </g>
);

const Snow: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g fill="#fff">
      {Array.from({length: 60}).map((_, i) => (
        <circle key={i} cx={(seed(i) * 1080 + f * 2) % 1080} cy={(seed(i + 70) * 1920 + f * (4 + seed(i) * 5)) % 1920} r={5 + seed(i + 3) * 9} />
      ))}
    </g>
  );
};

const Street: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#1a2150" />
    {[0, 280, 560, 840].map((x, i) => (
      <g key={x}>
        <rect x={x} y={760 + (i % 2) * 90} width={260} height={580} fill="#3b3f6e" stroke={INK} strokeWidth={8} />
        <rect x={x + 60} y={900 + (i % 2) * 90} width={90} height={100} fill={Y} />
      </g>
    ))}
    <rect y={1340} width={1080} height={580} fill="#e8f0ff" />
    <rect y={1430} width={1080} height={240} fill="#555a73" />
    <path d="M0 1550 H1080" stroke={Y} strokeWidth={12} strokeDasharray="90 60" />
  </g>
);

const Badge: React.FC<{text: string; y?: number; w?: number}> = ({text, y = 500, w = 440}) => (
  <g>
    <rect x={540 - w / 2} y={y} width={w} height={100} rx={24} fill={INK} />
    <text x={540} y={y + 70} textAnchor="middle" fontFamily={FONT} fontSize={56} fill={Y}>{text}</text>
  </g>
);

const Paper: React.FC<{lines: string[]; y?: number}> = ({lines, y = 620}) => (
  <g transform={`translate(540 ${y}) rotate(-2)`}>
    <rect x={-420} width={840} height={lines.length * 82 + 90} rx={16} fill="#fff6e8" stroke={INK} strokeWidth={10} />
    {lines.map((l, i) => (
      <text key={l} y={110 + i * 82} textAnchor="middle" fontFamily={FONT} fontSize={50} fill={INK}>{l}</text>
    ))}
  </g>
);

// ---------- the 11 scenes (frame is local to each scene, L is its length) ----------
type S = React.FC<{L: number}>;

const BreakIn: S = ({L}) => {
  const f = useCurrentFrame();
  const x = tw(f, 0, L * 0.3, 850, 560);
  const y = tw(f, 0, L * 0.3, 920, 1390) - Math.sin(tw(f, 0, L * 0.3) * Math.PI) * 200;
  return (
    <Stage>
      <Bedroom night />
      <rect x={110} y={1330} width={880} height={190} rx={30} fill="#7a5230" stroke={INK} strokeWidth={10} />
      <rect x={140} y={1270} width={260} height={110} rx={40} fill="#fff" stroke={INK} strokeWidth={9} />
      <Char who="me" x={720} y={1310} s={0.7} rot={-90} eyes={f < L * 0.3 ? 'closed' : 'wide'} sweat={f >= L * 0.3} mouth="open" />
      <rect x={440} y={1220} width={550} height={210} rx={40} fill="#4f8f99" stroke={INK} strokeWidth={10} />
      <Char who="asuka" x={x} y={y} s={0.75} anger armR={-140 + Math.sin(f / 5) * 12} sword />
      <Badge text="2:00 AM" />
      <Sfx text="WHOOSH!" x={300} y={820} at={Math.round(L * 0.35)} color={CYAN} />
    </Stage>
  );
};

const Threat: S = ({L}) => {
  const f = useCurrentFrame();
  const flash = f < 72;
  return (
    <Stage>
      <Bedroom night />
      {flash ? (
        <g>
          <rect x={70} y={520} width={940} height={960} rx={30} fill="#d8d2c4" stroke="#fff" strokeWidth={24} />
          <Badge text="P.E. TEACHER CRYING" y={560} w={800} />
          <Char who="kenji" x={700} y={1430} s={0.9} eyes="closed" mouth="open" />
          {[-60, 60].map((d) => <ellipse key={d} cx={700 + d} cy={1020 + ((f * 9 + d) % 260)} rx={14} ry={24} fill={CYAN} />)}
          <Char who="asuka" x={310} y={1430} s={0.65} anger />
        </g>
      ) : (
        <g>
          <Char who="me" x={300} y={1500} eyes="wide" sweat armR={-90} />
          <rect x={440} y={1070} width={200} height={130} fill={PINK} stroke={INK} strokeWidth={9} />
          <path d="M440 1070 L540 1150 L640 1070" fill="none" stroke={INK} strokeWidth={9} />
          <Char who="asuka" x={790} y={1500} s={0.8} anger armR={-130} sword />
          <Bubble x={650} y={720} lines={['Read it,', "and you're dead."]} at={72} until={L} />
        </g>
      )}
    </Stage>
  );
};

const Deal: S = () => {
  const f = useCurrentFrame();
  const shake = Math.sin(f / 4) * 8;
  return (
    <Stage>
      <Bedroom />
      <rect x={160} y={500} width={760} height={300} rx={20} fill={RED} stroke={INK} strokeWidth={12} />
      <text x={540} y={630} textAnchor="middle" fontFamily={FONT} fontSize={66} fill="#fff">CHRISTMAS PARTY</text>
      <text x={540} y={740} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={Y}>FRI 7 PM</text>
      <Char who="me" x={340} y={1500} eyes="wide" sweat armR={-70} />
      <Char who="asuka" x={750} y={1500} s={0.82} mouth="smile" armL={80} />
      <rect x={490} y={1215 + shake} width={110} height={75} rx={24} fill="#ffd2b0" stroke={INK} strokeWidth={9} />
      <Sfx text="CRUNCH!" x={540} y={950} at={50} color={CYAN} />
    </Stage>
  );
};

const Draft: S = ({L}) => {
  const f = useCurrentFrame();
  if (f < 96) {
    return (
      <Stage>
        <Hall />
        <g transform={`translate(540 960) scale(${tw(f, 0, 96, 0.95, 1.05)}) translate(-540 -960)`}>
          <Paper y={720} lines={['Dear Kenji,', 'I love your', 'stupid spiky hair.']} />
        </g>
      </Stage>
    );
  }
  return (
    <Stage>
      <Hall />
      <Char who="kenji" x={540} y={1640} s={tw(f, 96, 113, 1.1, 1.5)} mouth="smile" />
      <Sfx text="SHINE!" x={760} y={620} at={101} color={CYAN} />
    </Stage>
  );
};

const Rehearsal: S = ({L}) => {
  const f = useCurrentFrame();
  const punch = 90;
  const hit = f >= punch;
  return (
    <Stage>
      <Hall />
      <Char who="me" x={hit ? tw(f, punch, punch + 8, 370, 270) : 370} y={1500} rot={hit ? tw(f, punch, punch + 8, 0, -14) : 0} eyes={hit ? 'closed' : 'normal'} mouth={hit ? 'open' : 'flat'} armR={hit ? -10 : -75} />
      <Char who="asuka" x={710} y={1500} s={0.82} blush={hit} eyes={hit ? 'closed' : 'normal'} mouth="open" armL={hit ? 110 : 75} armR={hit ? -10 : 70} />
      <Bubble x={690} y={700} lines={['I like you!']} at={30} until={punch} />
      <Sfx text="POW!" x={440} y={900} at={punch} dur={36} color={RED} />
    </Stage>
  );
};

const Slapstick: S = ({L}) => {
  const f = useCurrentFrame();
  if (f < 102) {
    const span = 102 / 11;
    const n = Math.min(10, Math.floor(f / span));
    const p = (f % span) / span;
    const flip = n % 2 === 1;
    return (
      <Stage>
        <Hall scroll={n * 130} />
        <Char who="me" x={flip ? 700 : 380} y={1500} eyes="wide" sweat armR={flip ? -10 : -100} armL={flip ? 100 : 10} />
        <Char who="asuka" x={flip ? 470 : 610} y={tw(p, 0, 0.7, 1150, 1470)} s={0.75} rot={tw(p, 0, 0.7, 0, flip ? -55 : 55)} eyes="closed" mouth="open" />
        <Badge text={`TRIP ${n + 1} / 11`} />
      </Stage>
    );
  }
  if (f < 192) {
    return (
      <Stage>
        <Hall />
        <Paper lines={['"...catches me', 'when I fall."']} />
        <Char who="asuka" x={540} y={1550} s={0.8} blush mouth="smile" armR={-60} />
      </Stage>
    );
  }
  return (
    <Stage>
      <Bedroom />
      <Paper y={480} lines={['"best fried rice', 'in the world"']} />
      {Array.from({length: 14}).map((_, i) => (
        <circle key={i} cx={650 + (seed(i) - 0.5) * 260} cy={1320 - ((f * 6 + seed(i + 5) * 500) % 500)} r={35 + seed(i + 2) * 55} fill="#777" opacity={0.55} />
      ))}
      <Char who="asuka" x={300} y={1550} s={0.8} mouth="smile" armR={-80} />
      <path d="M500 1330 H820 Q660 1500 500 1330" fill="#333" stroke={INK} strokeWidth={10} />
      {[560, 640, 720].map((x, i) => <path key={x} d={`M${x} 1330 q${20 + Math.sin(f / 3 + i) * 20} -110 60 0`} fill={i % 2 ? Y : RED} stroke={INK} strokeWidth={7} />)}
    </Stage>
  );
};

const Party: S = ({L}) => {
  const f = useCurrentFrame();
  const blink = f > 60 && f % 28 < 6;
  return (
    <Stage>
      <rect width={1080} height={1920} fill="#2a1845" />
      <path d="M430 0 H650 L900 1500 H180 Z" fill="#fff3b8" opacity={0.3} />
      {Array.from({length: 14}).map((_, i) => <circle key={i} cx={i * 80 + 20} cy={520 + Math.sin(i) * 35} r={18} fill={[RED, Y, CYAN][(i + Math.floor(f / 12)) % 3]} />)}
      <path d="M140 800 L30 1100 H90 L0 1400 H280 L190 1100 H250 Z" fill="#2faa6e" stroke={INK} strokeWidth={9} />
      <rect y={1480} width={1080} height={440} fill="#6b3f2a" />
      <Char who="kenji" x={570} y={1540} eyes={blink ? 'closed' : 'normal'} armL={-25} armR={25} />
      <rect x={470} y={1250} width={200} height={140} fill="#fff6e8" stroke={INK} strokeWidth={9} />
      <Char who="asuka" x={920} y={1540} s={0.62} blush={f >= 99} sweat eyes="wide" mouth="open" />
      <Bubble x={560} y={720} lines={['Mate,', "I'm bald."]} at={99} until={L} />
      <Sfx text="SCRATCH!" x={540} y={1700} at={99} color={CYAN} />
    </Stage>
  );
};

const Confession: S = ({L}) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <Street />
      <Char who="me" x={230} y={1420} s={0.8} eyes={f > L * 0.5 ? 'wide' : 'normal'} blush={f > L * 0.6} />
      <Char who="asuka" x={tw(f, L * 0.7, L, 830, 600)} y={1420} s={0.72} blush anger eyes="closed" mouth="open" walk={f > L * 0.7 ? f / 3 : undefined} />
      <Bubble x={660} y={760} lines={['It was you,', 'you idiot!']} at={Math.round(L * 0.25)} until={L} />
      <Snow />
    </Stage>
  );
};

const Truck: S = ({L}) => {
  const f = useCurrentFrame();
  const dive = tw(f, L * 0.55, L * 0.72);
  const truckX = tw(f, L * 0.35, L * 0.85, 1300, -800);
  const shake = f > L * 0.55 && f < L * 0.8 ? (seed(f) - 0.5) * 30 : 0;
  return (
    <Stage>
      <g transform={`translate(${shake} 0)`}>
        <Street />
        <path d="M-60 1420 Q130 1180 420 1420 Z" fill="#fff" stroke={INK} strokeWidth={10} />
        <Char who="asuka" x={tw(dive, 0, 1, 620, 190)} y={1500 - Math.sin(dive * Math.PI) * 260} s={0.7} rot={-80 * dive} eyes="wide" mouth="open" />
        <Char who="me" x={tw(dive, 0, 1, 830, 350)} y={1500 - Math.sin(dive * Math.PI) * 200} s={0.82} rot={-60 * dive} eyes="wide" mouth="open" armL={100} />
        <g transform={`translate(${truckX} 0)`}>
          <path d="M0 1430 L-420 1300 V1560 Z" fill="#fff3b8" opacity={0.45} />
          <rect y={1180} width={230} height={350} rx={30} fill={RED} stroke={INK} strokeWidth={10} />
          <rect x={230} y={1090} width={470} height={440} fill="#c9ccdb" stroke={INK} strokeWidth={10} />
          <rect x={30} y={1220} width={120} height={110} fill={CYAN} stroke={INK} strokeWidth={8} />
          {[120, 560].map((x) => <circle key={x} cx={x} cy={1540} r={75} fill={INK} />)}
        </g>
      </g>
      <Badge text="CATCH #41" />
      <Sfx text="HONK!" x={760} y={900} at={Math.round(L * 0.45)} color={Y} />
      <Sfx text="FWUMP!" x={360} y={1000} at={Math.round(L * 0.72)} dur={36} color={CYAN} />
      <Snow />
    </Stage>
  );
};

const Snowbank: S = ({L}) => {
  const f = useCurrentFrame();
  const punch = 60;
  const hit = f >= punch;
  const laugh = hit ? 0 : Math.abs(Math.sin(f / 4)) * -18;
  return (
    <Stage>
      <Street />
      <Char who="me" x={840} y={1420} s={0.8} rot={-80} eyes={hit ? 'wide' : 'happy'} mouth="open" sweat={hit} />
      <Char who="asuka" x={500} y={1350 + laugh} s={0.75} eyes={hit ? 'squint' : 'happy'} mouth="open" blush anger={hit} armR={hit ? -95 : -10} />
      <path d="M40 1430 Q240 1240 480 1350 Q760 1220 1050 1440 Z" fill="#fff" stroke={INK} strokeWidth={10} />
      <Sfx text="POW!" x={760} y={850} at={punch} dur={36} color={RED} />
      <Snow />
    </Stage>
  );
};

const WindowGag: S = ({L}) => {
  const f = useCurrentFrame();
  const back = f >= 78;
  const p = back ? tw(f, 78, 109) : tw(f, 0, 43);
  return (
    <Stage>
      <Bedroom night={back} />
      <Char who="me" x={240} y={1500} s={0.9} eyes={back ? 'wide' : 'happy'} mouth={back ? 'open' : 'smile'} sweat={back} />
      <Char who="asuka" x={tw(p, 0, 1, 790, 640)} y={tw(p, 0, 1, 940, 1500)} s={tw(p, 0, 1, 0.45, 0.8)} mouth={back ? 'flat' : 'smile'} anger={back} sword={back} armR={back ? -140 : -10} />
      <rect x={360} y={1400} width={380} height={45} fill="#7a5230" stroke={INK} strokeWidth={9} />
      <path d="M460 1330 H640 Q550 1460 460 1330" fill="#fff" stroke={INK} strokeWidth={9} />
      <ellipse cx={550} cy={1330} rx={90} ry={24} fill="#fff3b8" stroke={INK} strokeWidth={8} />
      <Sfx text="CREAK..." x={400} y={800} at={78} dur={40} color={CYAN} />
    </Stage>
  );
};

const SCENES: S[] = [BreakIn, Threat, Deal, Draft, Rehearsal, Slapstick, Party, Confession, Truck, Snowbank, WindowGag];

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

export const MyShort: React.FC<MyShortProps> = ({handle}) => {
  const frame = useCurrentFrame();
  const sceneFrame = Math.max(0, frame - 12);
  const delay = frame - sceneFrame;
  return (
    <AbsoluteFill style={{backgroundColor: INK, overflow: 'hidden'}}>
      {SCENES.map((Scene, i) => {
        const from = CUTS[i];
        const L = CUTS[i + 1] - from;
        return (
          <Sequence key={i} from={from + delay} durationInFrames={L}>
            <AbsoluteFill>
              <Scene L={L} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      <Captions />
      <Sequence from={CUTS[SCENES.length]} durationInFrames={CARD_FRAMES}>
        <EndCard handle={handle} />
      </Sequence>
      <Audio src={staticFile('male.mp3')} />
    </AbsoluteFill>
  );
};
