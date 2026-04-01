export default function GovEmblem({ size = 42 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-label="O'zbekiston Davlat Gerbi">
      {/* White circle background */}
      <circle cx="100" cy="100" r="98" fill="white" stroke="#e0e0e0" strokeWidth="1"/>

      {/* ── OUTER GREEN WREATH (left – cotton, right – wheat) ── */}
      {/* Left cotton branch – main stem */}
      <path d="M52,170 Q38,140 34,110 Q30,82 42,58 Q50,42 62,32" stroke="#2d8c3e" strokeWidth="5" fill="none" strokeLinecap="round"/>
      {/* Left branch stems */}
      <path d="M40,130 Q28,125 24,115" stroke="#2d8c3e" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <path d="M36,108 Q24,100 22,90" stroke="#2d8c3e" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <path d="M38,86 Q27,76 27,65" stroke="#2d8c3e" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <path d="M44,66 Q37,54 38,44" stroke="#2d8c3e" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <path d="M52,50 Q48,38 52,28" stroke="#2d8c3e" strokeWidth="3" fill="none" strokeLinecap="round"/>
      {/* Cotton bolls – left side */}
      <g fill="white" stroke="#2d8c3e" strokeWidth="1.2">
        <ellipse cx="20" cy="113" rx="8" ry="7" transform="rotate(-20,20,113)"/>
        <ellipse cx="18" cy="88" rx="8" ry="7" transform="rotate(-15,18,88)"/>
        <ellipse cx="23" cy="64" rx="7.5" ry="6.5" transform="rotate(-10,23,64)"/>
        <ellipse cx="34" cy="43" rx="7" ry="6" transform="rotate(-5,34,43)"/>
        <ellipse cx="48" cy="27" rx="6.5" ry="5.5" transform="rotate(5,48,27)"/>
      </g>
      {/* Cotton boll detail lines */}
      <path d="M16,110 Q20,108 24,110 M16,116 Q20,114 24,116" stroke="#2d8c3e" strokeWidth="0.8" fill="none"/>
      <path d="M14,85 Q18,83 22,85 M14,91 Q18,89 22,91" stroke="#2d8c3e" strokeWidth="0.8" fill="none"/>
      {/* Cotton leaves */}
      <path d="M28,120 Q20,128 16,138" stroke="#2d8c3e" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M26,96 Q17,100 14,108" stroke="#2d8c3e" strokeWidth="2.5" fill="none" strokeLinecap="round"/>

      {/* Right wheat branch – main stem */}
      <path d="M148,170 Q162,140 166,110 Q170,82 158,58 Q150,42 138,32" stroke="#c8a020" strokeWidth="5" fill="none" strokeLinecap="round"/>
      {/* Right wheat branch stems */}
      <path d="M160,130 Q172,125 176,115" stroke="#c8a020" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <path d="M164,108 Q176,100 178,90" stroke="#c8a020" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <path d="M162,86 Q173,76 173,65" stroke="#c8a020" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <path d="M156,66 Q163,54 162,44" stroke="#c8a020" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <path d="M148,50 Q152,38 148,28" stroke="#c8a020" strokeWidth="3" fill="none" strokeLinecap="round"/>
      {/* Wheat heads – right side */}
      {[
        [175,112,15],[179,89,10],[173,64,5],[162,43,0],[148,27,-5]
      ].map(([cx,cy,r],i) => (
        <g key={i}>
          <ellipse cx={cx} cy={cy} rx="5" ry="10" fill="#f0c030" stroke="#c8a020" strokeWidth="1" transform={`rotate(${r},${cx},${cy})`}/>
          <ellipse cx={cx-4} cy={cy-3} rx="3.5" ry="7" fill="#f0c030" stroke="#c8a020" strokeWidth="0.8" transform={`rotate(${r-15},${cx-4},${cy-3})`}/>
          <ellipse cx={cx+4} cy={cy-3} rx="3.5" ry="7" fill="#f0c030" stroke="#c8a020" strokeWidth="0.8" transform={`rotate(${r+15},${cx+4},${cy-3})`}/>
        </g>
      ))}

      {/* ── UZ FLAG RIBBONS (3 horizontal bands through wreath) ── */}
      <path d="M28,118 Q100,112 172,118" stroke="#1AABDB" strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.92"/>
      <path d="M29,126 Q100,120 171,126" stroke="white" strokeWidth="4.5" fill="none" strokeLinecap="round"/>
      <path d="M28,133 Q100,127 172,133" stroke="#e8112d" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M29,136 Q100,130 171,136" stroke="white" strokeWidth="1" fill="none" strokeLinecap="round"/>
      <path d="M28,139 Q100,133 172,139" stroke="#22b14c" strokeWidth="5.5" fill="none" strokeLinecap="round"/>

      {/* ── INNER WHITE CIRCLE ── */}
      <circle cx="100" cy="96" r="58" fill="white" stroke="#e8d080" strokeWidth="1.5"/>

      {/* ── SUN RAYS ── */}
      {Array.from({length:24},(_,i)=>{
        const a=(i*15-90)*Math.PI/180
        return <line key={i} x1={100+22*Math.cos(a)} y1={96+22*Math.sin(a)} x2={100+52*Math.cos(a)} y2={96+52*Math.sin(a)} stroke="#f5c518" strokeWidth={i%2===0?"2.2":"1.2"} strokeLinecap="round" opacity="0.85"/>
      })}
      {/* Sun circle */}
      <circle cx="100" cy="96" r="20" fill="#f5c518" opacity="0.95"/>
      <circle cx="100" cy="96" r="14" fill="#fad740"/>

      {/* ── MOUNTAINS ── */}
      <polygon points="60,145 82,102 104,145" fill="#2a6e3a" opacity="0.9"/>
      <polygon points="86,145 108,88 130,145" fill="#1e5a2c" opacity="0.95"/>
      <polygon points="112,145 130,108 148,145" fill="#2a6e3a" opacity="0.9"/>
      {/* Snow caps */}
      <polygon points="108,88 103,100 113,100" fill="white" opacity="0.8"/>
      <polygon points="82,102 78,112 86,112" fill="white" opacity="0.7"/>
      {/* Green valley below */}
      <ellipse cx="100" cy="147" rx="52" ry="8" fill="#2d8c3e" opacity="0.6"/>
      {/* River */}
      <path d="M72,145 Q90,138 108,142 Q122,146 140,140" stroke="#6bcff6" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.8"/>

      {/* ── KHUMO BIRD (Simurg / Humo) ── */}
      {/* Body */}
      <ellipse cx="100" cy="120" rx="10" ry="8" fill="white" stroke="#ddd" strokeWidth="0.8"/>
      {/* Neck & head */}
      <path d="M100,112 Q100,105 103,100" stroke="white" strokeWidth="5" fill="none" strokeLinecap="round"/>
      <circle cx="103" cy="98" r="6" fill="white" stroke="#ddd" strokeWidth="0.8"/>
      {/* Beak */}
      <path d="M108,96 Q113,95 111,98 Q109,100 107,99Z" fill="#f0c030"/>
      {/* Eye */}
      <circle cx="105" cy="96" r="1.8" fill="#1a3060"/>
      {/* Crown feathers */}
      <path d="M103,93 Q101,87 103,82 M105,92 Q106,86 110,82 M101,93 Q98,87 96,83" stroke="#ddd" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      {/* Left wing – large spread */}
      <path d="M95,120 C80,112 60,105 42,108 C50,112 70,118 90,125Z" fill="white" stroke="#ddd" strokeWidth="0.8"/>
      <path d="M93,122 C75,118 55,118 38,124 C48,123 70,124 92,128Z" fill="white" stroke="#ddd" strokeWidth="0.7"/>
      <path d="M92,125 C72,124 52,128 36,136 C48,132 70,130 93,132Z" fill="white" stroke="#ccc" strokeWidth="0.7"/>
      {/* Wing feather lines left */}
      <path d="M88,122 Q72,115 58,112 M86,126 Q68,122 52,122 M85,130 Q66,129 48,133" stroke="#ccc" strokeWidth="0.8" fill="none"/>
      {/* Right wing – large spread */}
      <path d="M105,120 C120,112 140,105 158,108 C150,112 130,118 110,125Z" fill="white" stroke="#ddd" strokeWidth="0.8"/>
      <path d="M107,122 C125,118 145,118 162,124 C152,123 130,124 108,128Z" fill="white" stroke="#ddd" strokeWidth="0.7"/>
      <path d="M108,125 C128,124 148,128 164,136 C152,132 130,130 107,132Z" fill="white" stroke="#ccc" strokeWidth="0.7"/>
      {/* Wing feather lines right */}
      <path d="M112,122 Q128,115 142,112 M114,126 Q132,122 148,122 M115,130 Q134,129 152,133" stroke="#ccc" strokeWidth="0.8" fill="none"/>
      {/* Tail feathers */}
      <path d="M95,127 Q90,140 86,152 M100,128 Q100,142 100,155 M105,127 Q110,140 114,152" stroke="white" strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.9"/>
      <path d="M92,128 Q85,143 80,155 M107,128 Q115,143 120,155" stroke="#eee" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8"/>

      {/* ── BOTTOM RIBBON "O'ZBEKISTON" ── */}
      <path d="M48,162 Q100,175 152,162" stroke="#1AABDB" strokeWidth="9" fill="none" strokeLinecap="round"/>
      <path d="M50,164 Q100,177 150,164" stroke="white" strokeWidth="5" fill="none" strokeLinecap="round"/>
      <path d="M51,165 Q100,178 149,165" stroke="#e8112d" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M51,167 Q100,180 149,167" stroke="white" strokeWidth="1" fill="none" strokeLinecap="round"/>
      <path d="M50,169 Q100,182 150,169" stroke="#22b14c" strokeWidth="7" fill="none" strokeLinecap="round"/>
      {/* Ribbon text */}
      <text x="100" y="172" textAnchor="middle" fontSize="10" fontWeight="bold" fontFamily="Arial,sans-serif" fill="#c8a020" letterSpacing="1">O'ZBEKISTON</text>

      {/* ── TOP: CRESCENT + STAR (in blue octagon) ── */}
      <polygon points="100,4 106,10 114,10 118,16 114,22 106,22 100,28 94,22 86,22 82,16 86,10 94,10" fill="#1AABDB" stroke="#1490bb" strokeWidth="0.8"/>
      {/* Crescent */}
      <path d="M92,16 A9,9 0 1,1 108,16 A6,6 0 1,0 92,16Z" fill="white"/>
      {/* Star in crescent */}
      <path d="M108,11 L109.5,15.5 L114,15.5 L110.5,18 L112,22.5 L108,20 L104,22.5 L105.5,18 L102,15.5 L106.5,15.5Z" fill="white"/>
    </svg>
  )
}
