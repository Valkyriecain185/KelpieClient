import { MarkPaths } from './Mark';

const W = 1600;
const H = 900;
const SHORE = 590;

/** Always the same "random" numbers, so the prerendered scene matches the browser's */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const round = (value: number) => Math.round(value * 10) / 10;

/** A soft ridge line through evenly spaced heights, closed along the shore */
function ridge(heights: number[]) {
  const step = W / (heights.length - 1);
  let path = `M0 ${SHORE} L0 ${heights[0]}`;
  for (let i = 1; i < heights.length; i++) {
    const x = step * i;
    path += ` C${round(x - step * 0.6)} ${heights[i - 1]} ${round(x - step * 0.4)} ${heights[i]} ${round(x)} ${heights[i]}`;
  }
  return `${path} L${W} ${SHORE} Z`;
}

const random = seeded(77);

const stars = Array.from({ length: 90 }, (_, i) => ({
  x: round(random() * W),
  y: round(random() * 330),
  r: round(0.7 + random() * 1.1),
  twinkle: i % 9 === 0,
}));

const glints = Array.from({ length: 26 }, (_, i) => {
  const depth = i / 26;
  const width = 50 + depth * 170 * (0.5 + random());
  return {
    x: round(1100 + (random() - 0.5) * (150 + depth * 260) - width / 2),
    y: round(SHORE + 22 + depth * 280),
    width: round(width),
    group: i % 3,
  };
});

const reeds = [40, 1555].flatMap((centre, side) =>
  Array.from({ length: 15 }, () => {
    const x = centre + (random() - 0.5) * 170;
    const height = 90 + random() * 150;
    const lean = (random() - 0.35) * 70 * (side ? -1 : 1);
    return {
      d: `M${round(x)} ${H} Q${round(x)} ${round(H - height * 0.6)} ${round(x + lean)} ${round(H - height)}`,
      width: round(3 + random() * 4),
    };
  }),
);

/** The launcher's home background, redrawn so it stays sharp at any size */
export function LochScene() {
  return (
    <svg className="loch" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a2c48" />
          <stop offset=".55" stopColor="#0f5b70" />
          <stop offset="1" stopColor="#2a8f97" />
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b8b94" />
          <stop offset=".3" stopColor="#12596f" />
          <stop offset="1" stopColor="#08304a" />
        </linearGradient>
        <radialGradient id="glow">
          <stop offset=".3" stopColor="#fff3d9" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff3d9" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fc7c6" stopOpacity="0" />
          <stop offset="1" stopColor="#8fc7c6" stopOpacity=".4" />
        </linearGradient>
      </defs>

      <rect width={W} height={SHORE} fill="url(#sky)" />
      <g fill="#fff3d9">
        {stars.map((star, i) => (
          <circle key={i} className={star.twinkle ? 'twinkle' : undefined} cx={star.x} cy={star.y} r={star.r} />
        ))}
      </g>
      <circle cx="1108" cy="395" r="330" fill="url(#glow)" />
      <circle cx="1108" cy="395" r="118" fill="#fff3d9" />

      <path fill="#2a7787" d={ridge([452, 470, 420, 446, 478, 540, 520, 455, 400, 448, 440])} />
      <path fill="#1c6277" d={ridge([478, 436, 462, 510, 556, 530, 545, 508, 520, 440, 452])} />
      <path fill="#144f66" d={ridge([536, 502, 520, 572, 582, 566, 580, 560, 538, 545, 502])} />
      <rect y={SHORE - 110} width={W} height="110" fill="url(#mist)" />

      <rect y={SHORE} width={W} height={H - SHORE} fill="url(#water)" />
      <g fill="#06243a">
        <g transform="translate(913 266) scale(4.7)">
          <MarkPaths />
        </g>
        <g className="reflection" opacity=".38" transform="translate(913 876) scale(4.7 -3.75)">
          <MarkPaths />
        </g>
      </g>
      {[0, 1, 2].map((group) => (
        <g key={group} className={`glints glints-${group}`} fill="#fff3d9">
          {glints
            .filter((glint) => glint.group === group)
            .map((glint) => (
              <rect key={glint.y} x={glint.x} y={glint.y} width={glint.width} height="3" rx="1.5" />
            ))}
        </g>
      ))}
      <g stroke="#041a2b" fill="none" strokeLinecap="round">
        {reeds.map((reed) => (
          <path key={reed.d} d={reed.d} strokeWidth={reed.width} />
        ))}
      </g>
    </svg>
  );
}
