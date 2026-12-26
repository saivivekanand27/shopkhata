export default function ShopIllustration({ className = '' }) {
  return (
    <svg
      viewBox="0 0 620 470"
      className={className}
      role="img"
      aria-label="A warm local shop with a striped awning and ledger"
    >
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFDFC" />
          <stop offset="1" stopColor="#E8D9CD" />
        </linearGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="12" stdDeviation="10" floodOpacity=".14" />
        </filter>
      </defs>
      <ellipse cx="320" cy="417" rx="240" ry="20" fill="#21170F" opacity=".08" />
      <g filter="url(#shadow)">
        <path d="M120 182 296 92l189 90v224H120V182Z" fill="url(#wall)" />
        <path d="M94 195 296 79l214 116-23 34-191-104L117 229l-23-34Z" fill="#21170F" />
        <path d="M126 220h340v41H126z" fill="#F2A688" />
        {Array.from({ length: 7 }).map((_, index) => (
          <path
            key={index}
            d={`M${126 + index * 49} 220h49v41h-49z`}
            fill={index % 2 ? '#FFF8F1' : '#C58159'}
          />
        ))}
        <path d="M126 260h340v20H126z" fill="#21170F" opacity=".12" />
        <rect x="157" y="290" width="145" height="111" rx="3" fill="#9FD1D1" opacity=".45" />
        <rect x="166" y="299" width="127" height="92" fill="#F9F5EF" opacity=".72" />
        <path d="M166 350h127M229 299v92" stroke="#715849" strokeWidth="3" opacity=".45" />
        <rect x="331" y="287" width="94" height="119" fill="#21170F" />
        <rect x="342" y="298" width="72" height="108" fill="#C58159" />
        <circle cx="400" cy="352" r="4" fill="#F2A688" />
        <rect x="224" y="132" width="151" height="50" rx="3" fill="#F6F1EC" />
        <text x="299" y="163" textAnchor="middle" fontSize="24" fontWeight="700" fill="#21170F">
          SHOPKHATA
        </text>
      </g>
      <g>
        <rect x="88" y="350" width="80" height="55" rx="3" fill="#C58159" />
        <path d="m88 350 40-26 40 26" fill="#F2A688" />
        <rect x="468" y="366" width="70" height="39" rx="3" fill="#CCBCAA" />
        <path d="m468 366 35-23 35 23" fill="#715849" />
      </g>
      <g transform="translate(438 322) rotate(8)">
        <rect width="84" height="62" rx="5" fill="#FFFDFC" stroke="#21170F" strokeWidth="3" />
        <path d="M21 0v62M31 15h38M31 28h38M31 41h27" stroke="#C58159" strokeWidth="3" />
      </g>
    </svg>
  );
}
