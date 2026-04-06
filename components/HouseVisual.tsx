'use client'

interface HouseVisualProps {
  sanity: number
  fortitude: number
  harmony: number
}

export default function HouseVisual({ sanity, fortitude, harmony }: HouseVisualProps) {
  const avg = (sanity + fortitude + harmony) / 3
  const grayscale = avg < 50 ? Math.round((50 - avg) * 2) : 0
  const brightness = avg < 30 ? Math.max(40, Math.round(40 + avg * 2)) : 100
  const sepia = avg < 20 ? Math.round((20 - avg) * 3) : 0

  const filterStyle = [
    grayscale > 0 ? `grayscale(${grayscale}%)` : '',
    brightness < 100 ? `brightness(${brightness}%)` : '',
    sepia > 0 ? `sepia(${sepia}%)` : '',
  ]
    .filter(Boolean)
    .join(' ')

  const roofColor = avg > 60 ? '#8b4f3a' : avg > 30 ? '#6b3a2a' : '#3a2010'
  const wallColor = avg > 60 ? '#c8a87a' : avg > 30 ? '#a07850' : '#605030'
  const windowGlow = avg > 60 ? '#f0c040' : avg > 30 ? '#c08020' : '#604010'
  const doorColor = avg > 60 ? '#6b3a2a' : avg > 30 ? '#4a2818' : '#2a1508'
  const smokeOpacity = avg > 50 ? 0.6 : avg > 25 ? 0.3 : 0

  const statusText =
    avg > 80
      ? 'Hearth glows warm — all is well!'
      : avg > 60
        ? 'The household hums along.'
        : avg > 40
          ? 'A chill settles over the halls…'
          : avg > 20
            ? 'Shadows creep through the corridors…'
            : 'The house groans under dark curses!'

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="transition-all duration-1000"
        style={{ filter: filterStyle || undefined }}
      >
        <svg
          width="240"
          height="220"
          viewBox="0 0 240 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Smoke from chimney */}
          {smokeOpacity > 0 && (
            <g opacity={smokeOpacity}>
              <ellipse cx="172" cy="55" rx="5" ry="8" fill="#888" className="animate-pulse" />
              <ellipse cx="168" cy="40" rx="6" ry="9" fill="#999" className="animate-pulse" />
              <ellipse cx="172" cy="26" rx="7" ry="10" fill="#aaa" className="animate-pulse" />
            </g>
          )}

          {/* Chimney */}
          <rect x="165" y="58" width="18" height="28" fill={roofColor} />
          <rect x="163" y="55" width="22" height="6" fill={roofColor} rx="1" />

          {/* Roof */}
          <polygon
            points="20,110 120,30 220,110"
            fill={roofColor}
            stroke="#2c1810"
            strokeWidth="2"
          />
          {/* Roof shingles */}
          {[45, 55, 65, 75, 85, 95].map((y, i) => (
            <line
              key={i}
              x1={20 + (y - 30) * 0.83}
              y1={y}
              x2={220 - (y - 30) * 0.83}
              y2={y}
              stroke="#2c1810"
              strokeWidth="1"
              opacity="0.3"
            />
          ))}

          {/* Main walls */}
          <rect x="25" y="108" width="190" height="100" fill={wallColor} />
          <rect x="25" y="108" width="190" height="100" stroke="#2c1810" strokeWidth="2" />

          {/* Foundation */}
          <rect x="20" y="206" width="200" height="8" fill={roofColor} rx="2" />

          {/* Left window */}
          <rect x="45" y="125" width="45" height="40" fill="#1a1a2e" rx="3" />
          <rect x="45" y="125" width="45" height="40" stroke="#2c1810" strokeWidth="2" rx="3" />
          {/* Window glow */}
          <rect x="47" y="127" width="41" height="36" fill={windowGlow} opacity="0.3" rx="2" />
          {/* Window cross */}
          <line x1="67" y1="125" x2="67" y2="165" stroke="#2c1810" strokeWidth="1.5" />
          <line x1="45" y1="145" x2="90" y2="145" stroke="#2c1810" strokeWidth="1.5" />

          {/* Right window */}
          <rect x="150" y="125" width="45" height="40" fill="#1a1a2e" rx="3" />
          <rect x="150" y="125" width="45" height="40" stroke="#2c1810" strokeWidth="2" rx="3" />
          <rect x="152" y="127" width="41" height="36" fill={windowGlow} opacity="0.3" rx="2" />
          <line x1="172" y1="125" x2="172" y2="165" stroke="#2c1810" strokeWidth="1.5" />
          <line x1="150" y1="145" x2="195" y2="145" stroke="#2c1810" strokeWidth="1.5" />

          {/* Door */}
          <rect x="98" y="148" width="44" height="60" fill={doorColor} rx="3 3 0 0" />
          <rect x="98" y="148" width="44" height="60" stroke="#2c1810" strokeWidth="2" rx="3 3 0 0" />
          {/* Door arch */}
          <path
            d={`M 98 148 Q 120 128 142 148`}
            fill={doorColor}
            stroke="#2c1810"
            strokeWidth="2"
          />
          {/* Door handle */}
          <circle cx="135" cy="180" r="3" fill={windowGlow} />

          {/* Door panels */}
          <rect x="103" y="153" width="16" height="20" fill="none" stroke="#2c1810" strokeWidth="1" opacity="0.4" rx="1" />
          <rect x="121" y="153" width="16" height="20" fill="none" stroke="#2c1810" strokeWidth="1" opacity="0.4" rx="1" />

          {/* Path */}
          <path
            d="M 108 214 Q 100 218 90 220 L 150 220 Q 140 218 132 214 Z"
            fill="#8b7355"
            opacity="0.6"
          />

          {/* Flowers / bushes */}
          <circle cx="38" cy="205" r="8" fill="#2d5a27" opacity="0.8" />
          <circle cx="30" cy="208" r="6" fill="#2d5a27" opacity="0.7" />
          <circle cx="46" cy="208" r="6" fill="#2d5a27" opacity="0.7" />
          <circle cx="202" cy="205" r="8" fill="#2d5a27" opacity="0.8" />
          <circle cx="194" cy="208" r="6" fill="#2d5a27" opacity="0.7" />
          <circle cx="210" cy="208" r="6" fill="#2d5a27" opacity="0.7" />

          {/* Stars above house (show when healthy) */}
          {avg > 70 &&
            [[60, 20], [120, 15], [180, 22], [90, 10], [150, 8]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="2" fill="#f0c040" opacity="0.8" />
            ))}
        </svg>
      </div>

      <p
        className="text-center text-sm italic text-[#d4a017] max-w-[220px]"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        &ldquo;{statusText}&rdquo;
      </p>
    </div>
  )
}
