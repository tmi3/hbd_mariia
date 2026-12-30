import React, { useMemo } from 'react';

interface BirthdayCakeProps {
  visible: boolean;
  blowing: boolean;
  active: boolean;
  done: boolean;
  glowRef: React.RefObject<HTMLDivElement | null>;
  smokeActive: boolean[];
  flameRefs: React.MutableRefObject<(SVGGElement | null)[]>;
}

const SPRINKLE_COLORS = ['#6ec6ff', '#ffd166', '#7ee081', '#b39ddb', '#ffffff'];
const CANDLE_COLORS = ['#6ec6ff', '#ffd166', '#7ee081', '#ff8fab', '#b39ddb'];
const CANDLE_XS = [118, 139, 160, 181, 202];
const CHERRIES: [number, number][] = [
  [60, 196],
  [96, 198],
  [224, 198],
  [260, 196],
];

function buildDrips(x: number, w: number, y: number, n: number) {
  const items: { dx: number; dw: number; h: number }[] = [];
  for (let k = 0; k < n; k++) {
    const dx = x + ((k + 0.25) * w) / n;
    const dw = (w / n) * 0.5;
    const h = 10 + ((k * 7) % 15);
    items.push({ dx, dw, h });
  }
  return items;
}

export const BirthdayCake: React.FC<BirthdayCakeProps> = ({
  visible,
  blowing,
  active,
  done,
  glowRef,
  smokeActive,
  flameRefs,
}) => {
  const tierDrips = useMemo(
    () => [
      { x: 30, w: 260, y: 190, drips: buildDrips(30, 260, 190, 13) },
      { x: 60, w: 200, y: 135, drips: buildDrips(60, 200, 135, 10) },
      { x: 95, w: 130, y: 86, drips: buildDrips(95, 130, 86, 7) },
    ],
    [],
  );

  const sprinkles = useMemo(() => {
    const xsBase = [40, 70, 105];
    const xsSpan = [240, 180, 115];
    const ysBase = [218, 160, 104];
    const ysSpan = [30, 22, 16];
    return Array.from({ length: 46 }, (_, i) => {
      const t = i % 3;
      const x = xsBase[t] + ((i * 53) % xsSpan[t]);
      const y = ysBase[t] + ((i * 29) % ysSpan[t]);
      const angle = (i * 37) % 180;
      return {
        x,
        y,
        angle,
        color: SPRINKLE_COLORS[i % 5],
      };
    });
  }, []);

  return (
    <div className={`relative w-[min(78vw,320px)] ${blowing ? 'blowing' : ''}`}>
      <div
        ref={glowRef}
        className={`cake-glow pointer-events-none absolute left-1/2 top-[6%] aspect-square w-[150%] -translate-x-1/2 opacity-0 transition-opacity ${
          active && !done ? 'duration-100' : 'duration-[1500ms]'
        }`}
        aria-hidden="true"
      />
      <div className={visible ? 'cake-float' : ''}>
        <svg
          viewBox="0 0 320 290"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Three-tier birthday cake with five lit candles"
          className={`relative max-h-[36vh] w-full overflow-visible transition-all duration-[1400ms] ease-[cubic-bezier(0.2,0.9,0.3,1.2)] ${
            visible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-6 scale-[0.85] opacity-0'
          }`}
        >
          <defs>
            <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ff9db4" />
              <stop offset="1" stopColor="#e96a8d" />
            </linearGradient>
            <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffc2d1" />
              <stop offset="1" stopColor="#f58aa5" />
            </linearGradient>
            <linearGradient id="gC" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffe0e8" />
              <stop offset="1" stopColor="#ffa9bf" />
            </linearGradient>
            <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f3ecff" />
              <stop offset="1" stopColor="#b7a6dc" />
            </linearGradient>
            <radialGradient id="gCh" cx="0.35" cy="0.3">
              <stop offset="0" stopColor="#ff7a85" />
              <stop offset="1" stopColor="#b3122e" />
            </radialGradient>
          </defs>

          {/* Subtle ambient four-point stars around the cake */}
          {visible && (
            <g aria-hidden="true">
              <path
                className="sparkle-spin"
                style={{ transformOrigin: '36px 96px', animationDuration: '7s' }}
                d="M36 86l2.2 7.8L46 96l-7.8 2.2L36 106l-2.2-7.8L26 96l7.8-2.2z"
                fill="#ffe3a3"
                opacity="0.8"
              />
              <path
                className="sparkle-spin"
                style={{ transformOrigin: '286px 118px', animationDuration: '9s', animationDelay: '-3s' }}
                d="M286 110l1.8 6.2 6.2 1.8-6.2 1.8-1.8 6.2-1.8-6.2-6.2-1.8 6.2-1.8z"
                fill="#ff8fab"
                opacity="0.85"
              />
              <path
                className="sparkle-spin"
                style={{ transformOrigin: '52px 42px', animationDuration: '8s', animationDelay: '-1.5s' }}
                d="M52 36l1.4 4.6 4.6 1.4-4.6 1.4-1.4 4.6-1.4-4.6-4.6-1.4 4.6-1.4z"
                fill="#c4b5e6"
                opacity="0.75"
              />
              <path
                className="sparkle-spin"
                style={{ transformOrigin: '266px 48px', animationDuration: '6.5s', animationDelay: '-2.2s' }}
                d="M266 41l1.6 5.4 5.4 1.6-5.4 1.6-1.6 5.4-1.6-5.4-5.4-1.6 5.4-1.6z"
                fill="#ffc971"
                opacity="0.8"
              />
            </g>
          )}

          {/* Cake Plate */}
          <ellipse cx="160" cy="268" rx="150" ry="14" fill="url(#gP)" />
          <ellipse cx="160" cy="262" rx="140" ry="11" fill="#e4d9fa" />

          {/* Cake Tiers */}
          <rect x="30" y="190" width="260" height="70" rx="12" fill="url(#gA)" />
          <rect x="60" y="135" width="200" height="62" rx="12" fill="url(#gB)" />
          <rect x="95" y="86" width="130" height="55" rx="12" fill="url(#gC)" />

          {/* Icing Drips */}
          <g>
            {tierDrips.map((tier) => (
              <g key={tier.y}>
                <rect x={tier.x} y={tier.y} width={tier.w} height="9" rx="4" fill="#fff6ea" />
                {tier.drips.map((d, idx) => (
                  <rect
                    key={idx}
                    x={d.dx}
                    y={tier.y + 3}
                    width={d.dw}
                    height={d.h}
                    rx={d.dw / 2}
                    fill="#fff6ea"
                  />
                ))}
              </g>
            ))}
          </g>

          {/* Sprinkles */}
          <g>
            {sprinkles.map((s, idx) => (
              <rect
                key={idx}
                x={s.x}
                y={s.y}
                width="6"
                height="2.2"
                rx="1"
                fill={s.color}
                transform={`rotate(${s.angle} ${s.x} ${s.y})`}
              />
            ))}
          </g>

          {/* Cherries */}
          <g>
            {CHERRIES.map(([x, y], idx) => (
              <g key={idx}>
                <circle cx={x} cy={y - 2} r="9" fill="url(#gCh)" />
                <path
                  d={`M${x} ${y - 10}q4-9 10-11`}
                  stroke="#3b8a45"
                  strokeWidth="2"
                  fill="none"
                />
              </g>
            ))}
          </g>

          {/* Candles, Flames, Embers, and Smoke */}
          <g>
            {CANDLE_XS.map((x, i) => (
              <g key={x}>
                <rect x={x - 4.5} y="54" width="9" height="34" rx="2" fill={CANDLE_COLORS[i]} />
                <path
                  d={`M${x - 4.5} 62l9 4M${x - 4.5} 70l9 4M${x - 4.5} 78l9 4`}
                  stroke="#ffffff"
                  strokeOpacity="0.55"
                  strokeWidth="2"
                />
                <rect x={x - 0.8} y="47" width="1.6" height="8" fill="#3a2d2d" />
                <g
                  ref={(el) => {
                    flameRefs.current[i] = el;
                  }}
                  className="flame"
                  style={{ display: done ? 'none' : undefined }}
                >
                  <g className="flame-inner">
                    <ellipse cx={x} cy="35" rx="10" ry="15" fill="#ffb347" opacity="0.35" />
                    <path
                      d={`M${x} 20c9 11 9 22 0 29-9-7-9-18 0-29z`}
                      fill="#ffc94d"
                    />
                    <path
                      d={`M${x} 32c5 6 5 11 0 15-5-4-5-9 0-15z`}
                      fill="#fff8dc"
                    />
                  </g>
                </g>
                {visible && !done && (
                  <circle
                    className="ember"
                    cx={x}
                    cy="24"
                    r="1.7"
                    fill="#ffe3a3"
                    style={
                      {
                        '--ember-dur': `${1.9 + (i % 3) * 0.45}s`,
                        '--ember-delay': `${-i * 0.42}s`,
                        '--ember-dx': `${i % 2 === 0 ? 7 : -7}px`,
                      } as React.CSSProperties
                    }
                  />
                )}
                <circle
                  className={`smoke ${smokeActive[i] ? 'go' : ''}`}
                  cx={x}
                  cy="40"
                  r="4"
                  fill="#d8cfee"
                />
              </g>
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
};
