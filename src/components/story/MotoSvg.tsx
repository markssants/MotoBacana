/**
 * Ilustração estática da moto (usada quando não há WebGL ou com movimento reduzido).
 * `mode` controla o "quadro" de cada etapa.
 */
export default function MotoSvg({ mode }: { mode: "studio" | "xray" | "theft" | "recovered" }) {
  const xray = mode === "xray";
  const theft = mode === "theft";
  const body = theft ? "#5a1018" : "#ffb800";
  const stroke = xray ? "#3dff8f" : theft ? "#ff2d3d" : "#2b2b30";
  const fillOpacity = xray ? 0.12 : 1;
  return (
    <svg viewBox="0 0 400 240" className="h-auto w-full" role="img" aria-label="Ilustração de moto">
      <defs>
        <radialGradient id={`glow-${mode}`} cx="50%" cy="60%" r="50%">
          <stop offset="0%" stopColor={theft ? "#ff2d3d" : mode === "recovered" ? "#3dff8f" : "#ffb800"} stopOpacity="0.28" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="140" rx="200" ry="110" fill={`url(#glow-${mode})`} />
      <ellipse cx="200" cy="212" rx="150" ry="8" fill="#000" opacity="0.6" />
      {theft && (
        <g stroke="#ff2d3d" strokeLinecap="round" opacity="0.7">
          <line x1="0" y1="120" x2="70" y2="120" strokeWidth="3" />
          <line x1="10" y1="150" x2="90" y2="150" strokeWidth="2" />
          <line x1="20" y1="180" x2="60" y2="180" strokeWidth="2" />
        </g>
      )}
      <g transform={theft ? "translate(40 0) skewX(-6)" : undefined}>
        {/* rodas */}
        {[105, 300].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="170" r="42" fill="none" stroke={xray ? stroke : "#0d0d0f"} strokeWidth="14" />
            <circle cx={cx} cy="170" r="30" fill="none" stroke={xray ? stroke : "#8a8d96"} strokeWidth="3" />
            <circle cx={cx} cy="170" r="6" fill={xray ? stroke : "#c8ccd4"} />
          </g>
        ))}
        {/* garfo e quadro */}
        <path d="M300 170 L268 78" stroke={xray ? stroke : "#c8ccd4"} strokeWidth="7" strokeLinecap="round" />
        <path d="M150 128 L262 82 M150 128 L95 92" stroke={xray ? stroke : "#141418"} strokeWidth="8" strokeLinecap="round" />
        <path d="M105 170 L180 150" stroke={xray ? stroke : "#8a8d96"} strokeWidth="7" strokeLinecap="round" />
        {/* motor */}
        <rect x="165" y="125" width="62" height="48" rx="6" fill="#2a2b30" fillOpacity={fillOpacity} stroke={xray ? stroke : "none"} />
        {/* escapamento */}
        <path d="M200 178 L120 182 L70 150" stroke={xray ? stroke : "#c8ccd4"} strokeWidth="9" fill="none" strokeLinecap="round" />
        {/* tanque */}
        <path d="M205 82 Q235 60 268 78 L262 104 Q232 112 205 104 Z" fill={body} fillOpacity={fillOpacity} stroke={xray ? stroke : "none"} strokeWidth="2" />
        {/* carenagem lateral */}
        <path d="M120 104 L205 98 L208 140 L140 146 Z" fill={body} fillOpacity={fillOpacity} stroke={xray ? stroke : "none"} strokeWidth="2" strokeDasharray={xray ? "6 4" : undefined} />
        {/* banco e rabeta */}
        <path d="M110 88 Q160 80 210 86 L208 98 L114 102 Z" fill="#0b0b0d" fillOpacity={xray ? 0.3 : 1} stroke={xray ? stroke : "none"} />
        <path d="M70 84 L115 88 L118 102 L78 98 Z" fill={body} fillOpacity={fillOpacity} stroke={xray ? stroke : "none"} />
        <rect x="64" y="84" width="8" height="10" fill="#ff2d3d" />
        {/* farol e guidão */}
        <circle cx="282" cy="88" r="10" fill="#fff6d5" />
        <path d="M252 62 L272 68" stroke="#c8ccd4" strokeWidth="5" strokeLinecap="round" />
        {/* rastreador */}
        {(xray || mode === "recovered") && (
          <g>
            <rect x="150" y="112" width="34" height="16" rx="3" fill="#060607" stroke="#3dff8f" strokeWidth="1.5" />
            <circle cx="177" cy="117" r="2.5" fill="#3dff8f" />
            {xray && (
              <g fill="none" stroke="#3dff8f" opacity="0.6">
                <circle cx="167" cy="120" r="22" />
                <circle cx="167" cy="120" r="36" opacity="0.5" />
              </g>
            )}
          </g>
        )}
      </g>
      {mode === "recovered" && (
        <g transform="translate(320 30)">
          <circle r="24" fill="#3dff8f" />
          <path d="M-10 0 L-3 8 L11 -8" stroke="#000" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}
