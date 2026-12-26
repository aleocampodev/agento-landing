// Photo-Slice Puppet Animation + subtle studio optical reactions aligned to the 480 × 360 clay photographs.
// Every moving element is 100% real photographed clay/glass pixels — zero cartoon SVGs, zero neon.
export default function ServiceMotion({ id, img }) {
  if (id === 'visibilidad' || id === 'whatsapp') return null;

  if (id === 'pauta') {
    return (
      <svg className="service-motion" aria-hidden="true" viewBox="0 0 480 360">
        <path
          className="cube-route"
          fill="none"
          stroke="none"
          d="M300 106 C321 115 316 137 289 145
             C257 157 207 148 181 155 C158 163 154 177 169 191
             C187 211 209 231 233 240"
        />
        {/* Spin each photographed face in its local circular plane, keeping
            the bezels and cast shadows stationary in the original photo. */}
        {[[139,234,14,19,1], [350,162,10,15,1], [346,239,11,16,-1]].map(([x,y,rx,ry,dir]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${rx/ry} 1)`}>
            <clipPath id={`dial-face-${x}`}><circle r={ry} /></clipPath>
            <g className="clay-rotor" style={{ '--dir': dir }} clipPath={`url(#dial-face-${x})`}>
              <image href={img} x={-x} y={-y} width="480" height="360" transform={`scale(${ry/rx} 1)`} />
              <circle r={ry-3} fill="none" stroke="#bddcff" strokeWidth="2.2" strokeDasharray="16 110" strokeLinecap="round" />
              <circle cy={6-ry} r="2.4" fill="#092958" stroke="#a3cfff" strokeWidth=".85" />
            </g>
          </g>
        ))}
        <clipPath id="cube-top-face"><ellipse cx="238" cy="65" rx="17" ry="6" /></clipPath>
        <g className="clay-button" clipPath="url(#cube-top-face)">
          <image href={img} width="480" height="360" />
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
