import { useId, useState } from "react";

/**
 * Camiseta en SVG.
 *
 * De frente, con el escudo real en el pecho (sin dorsal: varios clubes
 * tienen más de un jugador). Si el escudo no carga, muestra las iniciales.
 * Las sombras y pliegues son capas semitransparentes para que la tela no se
 * vea plana sobre la foto del vestuario.
 */

// Camiseta colgada: mangas caídas, cuerpo largo (proporción de la foto).
const BODY =
  "M72 18 Q100 40 128 18 L170 30 Q190 46 198 108 L176 116 L166 90 L168 300 Q100 308 32 300 L34 90 L24 116 L2 108 Q10 46 30 30 Z";
const H = 320;

const Pattern = ({ kit }) => {
  const { pattern, base, accent } = kit;
  switch (pattern) {
    case "stripes":
      return (
        <>
          <rect width="200" height={H} fill={base} />
          {[-8, 32, 72, 112, 152, 192].map((x) => (
            <rect key={x} x={x} y="0" width="20" height={H} fill={accent} />
          ))}
        </>
      );
    case "v":
      return (
        <>
          <rect width="200" height={H} fill={base} />
          <path d="M30 24 L100 132 L170 24" fill="none" stroke={accent} strokeWidth="26" strokeLinejoin="miter" />
        </>
      );
    case "band":
      return (
        <>
          <rect width="200" height={H} fill={base} />
          <rect x="0" y="104" width="200" height="34" fill={accent} />
        </>
      );
    case "halves":
      return (
        <>
          <rect width="100" height={H} fill={base} />
          <rect x="100" width="100" height={H} fill={accent} />
        </>
      );
    default:
      return (
        <>
          <rect width="200" height={H} fill={base} />
          <rect x="0" y="0" width="200" height={H} fill={accent} opacity="0.06" />
        </>
      );
  }
};

const ClubJersey = ({ club, hanger = true, style, className }) => {
  const [crestFailed, setCrestFailed] = useState(false);
  const uid = useId().replace(/:/g, "");
  const { kit } = club;
  const clip = `jc-${uid}`;
  const shade = `js-${uid}`;
  const light = `jl-${uid}`;
  const initials = (club.short ?? club.name)
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();

  return (
    <svg
      viewBox="0 -40 200 356"
      className={className}
      style={{ display: "block", overflow: "visible", ...style }}
      role="img"
      aria-label={`Camiseta de ${club.name}`}
    >
      <defs>
        <clipPath id={clip}>
          <path d={BODY} />
        </clipPath>
        <linearGradient id={shade} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="0.22" stopColor="#000" stopOpacity="0.08" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="0.78" stopColor="#000" stopOpacity="0.1" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>
        <radialGradient id={light} cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#fff2d6" stopOpacity="0.28" />
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.45" />
        </radialGradient>
      </defs>

      {hanger && (
        <g fill="none" stroke="#b9b3a8" strokeLinecap="round">
          <path d="M100 4 L100 -10 Q100 -32 87 -32 Q76 -32 76 -21" strokeWidth="3.5" />
          <path d="M100 4 L36 30 M100 4 L164 30" strokeWidth="5" stroke="#4a3a2c" />
        </g>
      )}

      <g clipPath={`url(#${clip})`}>
        <Pattern kit={kit} />

        {/* Puños y cuello */}
        <path d="M2 108 L24 116 L27 106 L4 98 Z M198 108 L176 116 L173 106 L196 98 Z" fill={kit.trim} />
        <path d="M72 18 Q100 40 128 18" fill="none" stroke={kit.trim} strokeWidth="8" />

        {/* Escudo en el pecho (lado del corazón = derecha de quien mira) */}
        {club.crest && !crestFailed ? (
          <image
            href={club.crest}
            x="110"
            y="52"
            width="46"
            height="46"
            preserveAspectRatio="xMidYMid meet"
            onError={() => setCrestFailed(true)}
          />
        ) : (
          <text x="133" y="82" fontSize="15" fontWeight="700" fontFamily='"Space Grotesk", sans-serif'
            fill={kit.ink} textAnchor="middle">
            {initials}
          </text>
        )}

        {/* Volumen: costados en sombra, luz del foco arriba, pliegues */}
        <rect width="200" height={H} fill={`url(#${shade})`} />
        <rect width="200" height={H} fill={`url(#${light})`} />
        <path d="M70 130 Q78 210 64 302 M138 140 Q128 220 142 302 M100 260 Q94 284 104 306"
          stroke="#000" strokeOpacity="0.16" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M75 128 Q83 208 69 300" stroke="#fff" strokeOpacity="0.08" strokeWidth="3" fill="none" />
      </g>
      <path d={BODY} fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="1.2" />
    </svg>
  );
};

export default ClubJersey;
