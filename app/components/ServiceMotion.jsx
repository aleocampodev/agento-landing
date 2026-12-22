// Photo-Slice Puppet Animation + subtle studio optical reactions aligned to the 480 × 360 clay photographs.
// Every moving element is 100% real photographed clay/glass pixels — zero cartoon SVGs, zero neon.
export default function ServiceMotion({ id, img }) {
  if (id === 'visibilidad') {
    return (
      <svg className="service-motion" aria-hidden="true" viewBox="0 0 480 360">
        <defs>
          <clipPath id="clay-arch-rim">
            <path d="M209 134V120 C209 41 319 25 325 119V270 Q325 275 320 275L214 287 Q209 287 209 282V206L220 206V269 Q220 273 224 273L310 263 Q315 263 315 258V121 C312 51 223 49 220 123V134Z" />
          </clipPath>
          <linearGradient id="clay-window">
            <stop stopColor="#fff3cd" stopOpacity="0" />
            <stop offset=".48" stopColor="#fff9e6" stopOpacity=".55" />
            <stop offset="1" stopColor="#fff3cd" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="glass-window" gradientTransform="rotate(20 .5 .5)">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff9eb" stopOpacity=".38" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="seat-fade">
            <stop offset="84%" stopColor="white" />
            <stop offset="100%" stopColor="black" />
          </radialGradient>
          <mask id="disc-seat">
            <ellipse cx="212" cy="170" rx="44" ry="49" fill="url(#seat-fade)" />
          </mask>
          <clipPath id="clay-disc">
            <ellipse cx="212" cy="170" rx="36" ry="40" />
          </clipPath>
          <radialGradient id="clay-bounce">
            <stop stopColor="#8ae5e7" stopOpacity=".68" />
            <stop offset="1" stopColor="#65cbcf" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g clipPath="url(#clay-arch-rim)">
          <path className="clay-window" fill="url(#clay-window)" d="M0 0H112L-8 320H-120Z" />
        </g>
        {/* Fill the socket behind the disc so its resting outline never doubles. */}
        <g mask="url(#disc-seat)">
          <rect x="168" y="121" width="88" height="98" fill="#e3dace" />
          <rect x="168" y="121" width="43" height="98" fill="#20515a" />
          <rect x="209" y="121" width="11" height="98" fill="#68c7ce" />
        </g>
        <ellipse cx="212" cy="170" rx="5.5" ry="40" fill="#d4e3df" stroke="#f4faf7" strokeWidth="1.1" />
        <g className="clay-disc-float">
          <g className="slice-frosted-lens" clipPath="url(#clay-disc)">
            <image href={img} width="480" height="360" preserveAspectRatio="xMidYMid slice" />
            <ellipse className="optical-lens-glow" cx="244" cy="170" rx="52" ry="45" fill="url(#clay-bounce)" />
            <ellipse cx="212" cy="170" rx="35" ry="39" stroke="#efffff" strokeOpacity=".55" strokeWidth="1.5" fill="none" />
            <rect className="clay-glint" x="144" y="120" width="63" height="100" fill="url(#glass-window)" />
          </g>
        </g>
        <ellipse className="clay-reflection" cx="249" cy="264" rx="37" ry="8" fill="url(#clay-bounce)" />
      </svg>
    );
  }

  if (id === 'pauta') {
    return (
      <svg className="service-motion" aria-hidden="true" viewBox="0 0 480 360">
        {/* Exact continuous spline: lands on top-center blue button (239,64), rolls smoothly into open ivory S-slide to hole */}
        <path
          className="cube-route"
          fill="none"
          stroke="none"
          d="M239 64 C264 66 284 84 298 106 C322 118 318 140 278 148
             C236 156 184 148 166 164 C152 178 166 198 190 218 C210 234 228 244 240 246"
        />
        <defs>
          <radialGradient id="mask-dial-grad">
            <stop offset="72%" stopColor="white" />
            <stop offset="100%" stopColor="black" />
          </radialGradient>
          <mask id="mask-top-dial">
            <ellipse cx="238" cy="70" rx="23" ry="12" fill="url(#mask-dial-grad)" />
          </mask>
        </defs>
        {/* Real photographed royal-blue toothed dials rotating in sync with the rolling sphere */}
        {/* Rotate in circular coordinates, then restore the photographed perspective. */}
        {[[138,236,14,19,1],[350,161,11,16,1],[345,239,12,17,-1]].map(([x,y,rx,ry,dir]) => (
          <g key={y} transform={`translate(${x} ${y}) scale(${rx/ry} 1)`}>
            <clipPath id={`dial-face-${y}`}><circle r={ry} /></clipPath>
            <g className="clay-rotor" style={{'--dir':dir}} clipPath={`url(#dial-face-${y})`}>
              <image href={img} x={-x} y={-y} width="480" height="360" transform={`scale(${ry/rx} 1)`} />
              <circle r={ry-3} stroke="#c5e3ff" strokeOpacity=".88" strokeWidth="2.6" strokeDasharray="19 120" strokeLinecap="round" fill="none" />
              <circle cx="0" cy={6-ry} r="2.8" fill="#0a264b" stroke="#92cdf6" strokeWidth=".85" />
            </g>
          </g>
        ))}
        <g mask="url(#mask-top-dial)">
          <g className="slice-top-dial">
            <image href={img} width="480" height="360" preserveAspectRatio="xMidYMid slice" />
          </g>
        </g>
      </svg>
    );
  }

  if (id === 'whatsapp') {
    // Each outline isolates one symmetric pair in the 480 × 360 photograph.
    const rings = [
      'M116 180 Q108 195 116 206 Q120 215 111 213 C92 207 93 181 105 172 Q119 171 116 180Z M126 173 Q125 164 137 168 C154 172 151 204 140 207 Q127 205 127 201 C135 184 133 180 126 173Z',
      'M103 171 C90 189 92 209 104 222 Q107 232 97 228 C74 218 73 183 90 161 Q105 159 103 171Z M138 160 Q136 149 150 154 C168 164 171 201 149 218 Q137 216 139 208 C152 188 152 174 138 160Z',
      'M90 157 C69 183 75 219 92 237 Q95 249 85 244 C57 228 51 175 77 148 Q94 148 90 157Z M149 145 Q147 132 163 139 C187 154 187 201 163 229 Q148 226 151 219 C172 189 167 165 149 145Z',
      'M77 145 C47 174 53 228 80 255 Q83 267 72 262 C34 242 24 177 62 135 Q81 134 77 145Z M160 129 Q160 116 177 126 C209 157 201 213 176 241 Q160 239 163 231 C191 194 185 153 160 129Z',
    ];
    return (
      <svg className="service-motion" aria-hidden="true" viewBox="0 0 480 360">
        <defs>
          {rings.map((d,i) => (
            <clipPath key={i} id={`wifi-ring-${i}`}><path transform="translate(123 -61)" d={d} /></clipPath>
          ))}
          <radialGradient id="pedestal-led-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff3d1" stopOpacity=".95" />
            <stop offset="45%" stopColor="#ffcf82" stopOpacity=".46" />
            <stop offset="100%" stopColor="#ffb85c" stopOpacity="0" />
          </radialGradient>
        </defs>
        {rings.map((_,i) => (
          <g key={i} className="wifi-ring" style={{ '--delay': `${i*175}ms` }}>
            <g clipPath={`url(#wifi-ring-${i})`}>
              <image href={img} width="480" height="360" preserveAspectRatio="xMidYMid slice" />
            </g>
          </g>
        ))}
        <g className="optical-led-bloom">
          <ellipse cx="386" cy="218" rx="72" ry="27" fill="url(#pedestal-led-grad)" />
          <path d="M338 206 C341 225 426 228 433 206" fill="none" stroke="#fff4bb" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="385" cy="252" rx="75" ry="12" fill="url(#pedestal-led-grad)" opacity=".48" />
        </g>
      </svg>
    );
  }

  return (
    <svg className="service-motion" aria-hidden="true" viewBox="0 0 480 360">
      <defs>
        <linearGradient id="prism-caustic-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#80f2ff" stopOpacity="0" />
          <stop offset="32%" stopColor="#88f7e2" stopOpacity=".46" />
          <stop offset="56%" stopColor="#fff6c4" stopOpacity=".38" />
          <stop offset="78%" stopColor="#c9b6ff" stopOpacity=".30" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="prism-glint-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity=".42" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="column-shadow">
          <stop stopColor="#3f2f20" stopOpacity=".55" />
          <stop offset="1" stopColor="#443626" stopOpacity="0" />
        </radialGradient>
        <clipPath id="clip-crystal-prism">
          <polygon points="279,139 314,129 350,138 348,282 314,296 278,283" />
        </clipPath>
      </defs>
      {/* Keep both crystal feet on the clear floor above the ball's landing. */}
      {[32,73].map((x,i) => (
        <g key={x} transform={`translate(${x} ${234-i*8})`}>
          <ellipse cx="28" cy="-3" rx="39" ry="10" fill="url(#column-shadow)" />
          <g transform="scale(.54 .83) translate(-278 -296)">
            <g className="crystal-column" style={{ '--phase': i ? '-1.65s' : '0s' }}>
              <g clipPath="url(#clip-crystal-prism)">
                <image href="/assets/img/service-metricas.webp" width="480" height="360" opacity=".85" />
                <rect className="optical-prism-glint" x="240" y="120" width="38" height="185" fill="url(#prism-glint-grad)" />
              </g>
            </g>
          </g>
        </g>
      ))}
      {/* Delicate rainbow caustics gliding across the emerald stair treads on each bounce */}
      <path
        className="optical-prism-shimmer"
        fill="url(#prism-caustic-grad)"
        d="M174 164 L268 186 L256 226 L160 202 Z"
      />
    </svg>
  );
}
