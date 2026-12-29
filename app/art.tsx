export function Art() {
  return (
    <svg className="art" viewBox="0 0 540 440" aria-hidden>
      <defs>
        <radialGradient id="p" cx=".28" cy=".2" r=".82">
          <stop stopColor="#eee4ff" />
          <stop offset=".28" stopColor="#b59aff" />
          <stop offset=".62" stopColor="#8050fe" />
          <stop offset=".88" stopColor="#5321ca" />
          <stop offset="1" stopColor="#9574ff" />
        </radialGradient>
        <radialGradient id="y" cx=".29" cy=".2" r=".8">
          <stop stopColor="#fffcd0" />
          <stop offset=".46" stopColor="#ffdc50" />
          <stop offset=".91" stopColor="#ff9d16" />
          <stop offset="1" stopColor="#ffbd30" />
        </radialGradient>
        <linearGradient id="t">
          <stop stopColor="#0d988e" />
          <stop offset=".33" stopColor="#72ffe6" />
          <stop offset=".7" stopColor="#17ceb9" />
          <stop offset="1" stopColor="#02878b" />
        </linearGradient>
        <filter id="blur">
          <feGaussianBlur stdDeviation="13" />
        </filter>
      </defs>
      <ellipse
        cx="268"
        cy="382"
        rx="148"
        ry="15"
        fill="#7448ec"
        opacity=".21"
        filter="url(#blur)"
      />
      <g fill="none" stroke="#9582e0" strokeWidth="1.5">
        <ellipse
          cx="270"
          cy="221"
          rx="254"
          ry="92"
          transform="rotate(23 270 221)"
          strokeDasharray="6 6"
        />
        <ellipse
          cx="272"
          cy="218"
          rx="244"
          ry="87"
          transform="rotate(-22 272 218)"
        />
      </g>
      <g className="float">
        <g transform="translate(266 213) rotate(-39)">
          {Array.from({ length: 420 }, (_, i) => {
            let a = Math.PI * (i / 210 - 1);
            return (
              <circle
                key={i}
                cx={144 * Math.cos(a)}
                cy={80 * Math.sin(a)}
                r="59"
                fill="url(#p)"
              />
            );
          })}
        </g>
        <g transform="translate(383 303) rotate(24)">
          <path d="M-78 46 L0 -104 L78 46 Q0 96 -78 46" fill="url(#t)" />
          <ellipse cy="46" rx="78" ry="24" fill="#039b97" />
        </g>
        <circle cx="128" cy="107" r="44" fill="url(#y)" />
      </g>
      <g fontFamily="Georgia" fontStyle="italic" fill="#7551da" fontSize="39">
        <text transform="translate(205 68) rotate(-12)">x²</text>
        <text transform="translate(445 176) rotate(12)">π</text>
        <text transform="translate(43 298) rotate(-14)">√x</text>
      </g>
      <path
        d="M430 38q2 24 24 26-22 2-24 26-2-24-24-26 22-2 24-26M81 342q2 15 16 17-14 2-16 17-2-15-16-17 14-2 16-17"
        fill="#7854ff"
      />
      <circle cx="480" cy="258" r="12" fill="url(#y)" />
      <circle cx="46" cy="190" r="9" fill="url(#t)" />
    </svg>
  );
}
