import React from 'react';

/**
 * Estrela curva oficial de 4 pontas da identidade visual Aroma.
 */
interface AromaFourPointStarProps {
  size?: number;
  color?: string;
  className?: string;
}

export const AromaFourPointStar: React.FC<AromaFourPointStarProps> = ({
  size = 24,
  color = '#820b28',
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M16 1 Q18 14 31 16 Q18 18 16 31 Q14 18 1 16 Q14 14 16 1 Z"
      fill={color}
    />
  </svg>
);

/**
 * Toldo listrado oficial Aroma (Vinho #820b28 e Creme #f6efdd com acabamento Verde Oliva #7e8b60).
 */
export const AromaAwningBar: React.FC = () => {
  const stripes = Array.from({ length: 44 }, (_, idx) => idx);

  return (
    <div className="w-full select-none overflow-hidden" aria-hidden="true">
      {/* Faixa superior pontilhada em Verde Oliva sobre Creme */}
      <div className="w-full h-2.5 bg-[#f6efdd] flex items-center px-1 border-b border-[#7e8b60]/20">
        <div
          className="w-full h-1.5"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to right, #7e8b60 0px, #7e8b60 8px, transparent 8px, transparent 16px)',
          }}
        />
      </div>

      {/* Arcos listrados do toldo */}
      <div className="w-full flex bg-[#f6efdd]/60">
        {stripes.map((idx) => {
          const isWine = idx % 2 === 0;
          return (
            <div
              key={idx}
              className={`flex-1 min-w-[22px] sm:min-w-[28px] h-7 sm:h-9 rounded-b-full transition-colors ${
                isWine
                  ? 'bg-[#820b28] shadow-[0_3px_6px_rgba(99,26,9,0.22)]'
                  : 'bg-[#f6efdd] border-x border-b border-[#820b28]/10 shadow-[0_3px_6px_rgba(99,26,9,0.12)]'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};

/**
 * Padronagem contínua de estrelas 4 pontas na paleta oficial Aroma.
 */
export const AromaStarPatternStrip: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    className={`w-full overflow-hidden bg-[#fbf7ee] border-y border-[#c68e5b]/25 ${className}`}
    aria-hidden="true"
  >
    <svg className="w-full h-24 sm:h-28 block" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern
          id="aroma-star-tile"
          width="216"
          height="108"
          patternUnits="userSpaceOnUse"
        >
          {/* Linha 1 */}
          <path d="M18 3 Q20 16 33 18 Q20 20 18 33 Q16 20 3 18 Q16 16 18 3 Z" fill="#c68e5b" />
          <path d="M54 3 Q56 16 69 18 Q56 20 54 33 Q52 20 39 18 Q52 16 54 3 Z" fill="#924529" />
          <path d="M90 3 Q92 16 105 18 Q92 20 90 33 Q88 20 75 18 Q88 16 90 3 Z" fill="#820b28" />
          <path d="M126 3 Q128 16 141 18 Q128 20 126 33 Q124 20 111 18 Q124 16 126 3 Z" fill="#631a09" />
          <path d="M162 3 Q164 16 177 18 Q164 20 162 33 Q160 20 147 18 Q160 16 162 3 Z" fill="#7e8b60" />
          <path d="M198 3 Q200 16 213 18 Q200 20 198 33 Q196 20 183 18 Q196 16 198 3 Z" fill="#e6dac0" />

          {/* Linha 2 (deslocada) */}
          <path d="M36 39 Q38 52 51 54 Q38 56 36 69 Q34 56 21 54 Q34 52 36 39 Z" fill="#7e8b60" />
          <path d="M72 39 Q74 52 87 54 Q74 56 72 69 Q70 56 57 54 Q70 52 72 39 Z" fill="#e6dac0" />
          <path d="M108 39 Q110 52 123 54 Q110 56 108 69 Q106 56 93 54 Q106 52 108 39 Z" fill="#c68e5b" />
          <path d="M144 39 Q146 52 159 54 Q146 56 144 69 Q142 56 129 54 Q142 52 144 39 Z" fill="#7e8b60" />
          <path d="M180 39 Q182 52 195 54 Q182 56 180 69 Q178 56 165 54 Q178 52 180 39 Z" fill="#820b28" />
          <path d="M0 39 Q2 52 15 54 Q2 56 0 69 Q-2 56 -15 54 Q-2 52 0 39 Z" fill="#924529" />
          <path d="M216 39 Q218 52 231 54 Q218 56 216 69 Q214 56 201 54 Q214 52 216 39 Z" fill="#924529" />

          {/* Linha 3 */}
          <path d="M18 75 Q20 88 33 90 Q20 92 18 105 Q16 92 3 90 Q16 88 18 75 Z" fill="#c68e5b" />
          <path d="M54 75 Q56 88 69 90 Q56 92 54 105 Q52 92 39 90 Q52 88 54 75 Z" fill="#820b28" />
          <path d="M90 75 Q92 88 105 90 Q92 92 90 105 Q88 92 75 90 Q88 88 90 75 Z" fill="#631a09" />
          <path d="M126 75 Q128 88 141 90 Q128 92 126 105 Q124 92 111 90 Q124 88 126 75 Z" fill="#7e8b60" />
          <path d="M162 75 Q164 88 177 90 Q164 92 162 105 Q160 92 147 90 Q160 88 162 75 Z" fill="#e6dac0" />
          <path d="M198 75 Q200 88 213 90 Q200 92 198 105 Q196 92 183 90 Q196 88 198 75 Z" fill="#c68e5b" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#aroma-star-tile)" />
    </svg>
  </div>
);

/**
 * Placa circular de fachada oficial Aroma (Creme #f6efdd + Borda Vinho #820b28 + Logotipo).
 */
export const AromaStorefrontSign: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    className={`relative inline-flex items-center justify-center rounded-full bg-[#631a09] p-1.5 sm:p-2 shadow-[0_18px_40px_rgba(99,26,9,0.22)] ${className}`}
  >
    <div className="w-52 h-52 sm:w-64 sm:h-64 rounded-full bg-[#f6efdd] border-[8px] border-[#820b28] flex flex-col items-center justify-center px-5 text-center shadow-inner relative">
      {/* Marca do grão/vapor em Vinho Aroma */}
      <div
        className="w-16 h-16 sm:w-20 sm:h-20 bg-[#820b28] mb-1 shrink-0"
        style={{
          maskImage: "url('/logo.png')",
          WebkitMaskImage: "url('/logo.png')",
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
          maskPosition: 'center',
          WebkitMaskPosition: 'center',
          maskSize: 'contain',
          WebkitMaskSize: 'contain',
        }}
        aria-hidden="true"
      />
      <span className="font-amarego text-4xl sm:text-5xl text-[#2b0a03] leading-none tracking-tight">
        Aroma
      </span>
      <div className="mt-1.5 flex items-center gap-1.5 text-[#820b28]">
        <AromaFourPointStar size={11} color="#c68e5b" />
        <span className="font-montserrat text-[11px] sm:text-xs font-bold tracking-[0.18em] uppercase text-[#631a09]">
          Cafeteria
        </span>
        <AromaFourPointStar size={11} color="#c68e5b" />
      </div>
    </div>
  </div>
);

/**
 * Fita curva sinuosa inspirada na Referência 2, traduzida 100% para as cores Aroma.
 */
interface AromaCurvedRibbonProps {
  variant: 'top' | 'bottom';
  className?: string;
}

export const AromaCurvedRibbon: React.FC<AromaCurvedRibbonProps> = ({
  variant,
  className = '',
}) => {
  const isTop = variant === 'top';
  const pathId = isTop ? 'aroma-ribbon-path-top' : 'aroma-ribbon-path-bottom';
  const ribbonFill = isTop ? '#c68e5b' : '#7e8b60';
  const borderStroke = isTop ? '#924529' : '#626d4a';
  const textFill = isTop ? '#2b0a03' : '#f6efdd';
  const label = isTop
    ? '✦ TORRA ESPECIAL ✦ FORNADA DIÁRIA ✦ AROMA CAFETERIA ✦ FEITO NA HORA ✦ TORRA ESPECIAL ✦ FORNADA DIÁRIA ✦'
    : '✦ CARDÁPIO ARTESANAL ✦ GRÃOS 100% ARÁBICA ✦ DOCES & SALGADOS ✦ AROMA CAFETERIA ✦ PEÇA ONLINE ✦';

  const dPath = isTop
    ? 'M -80 86 Q 190 12 430 74 T 960 66 T 1520 56'
    : 'M -80 56 Q 260 116 560 48 T 1090 78 T 1520 44';

  return (
    <div
      className={`w-full overflow-hidden select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 132"
        preserveAspectRatio="none"
        className="w-full h-16 sm:h-24 md:h-28 overflow-visible"
      >
        <defs>
          <path id={pathId} d={dPath} fill="none" />
        </defs>
        {/* Sombra / Borda da fita */}
        <use
          href={`#${pathId}`}
          stroke={borderStroke}
          strokeWidth="44"
          strokeLinecap="round"
          opacity="0.22"
          transform="translate(0, 4)"
        />
        {/* Corpo da fita */}
        <use
          href={`#${pathId}`}
          stroke={ribbonFill}
          strokeWidth="42"
          strokeLinecap="round"
        />
        {/* Texto acompanhando a curva */}
        <text
          fill={textFill}
          className="font-montserrat font-extrabold uppercase tracking-[0.18em]"
          fontSize="14.5"
          dy="5"
        >
          <textPath href={`#${pathId}`} startOffset="2%">
            {label}
          </textPath>
        </text>
      </svg>
    </div>
  );
};

/**
 * Seta desenhada à mão em SVG (inspirada na Referência 1).
 */
export const AromaHandDrawnArrow: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 120 64"
    fill="none"
    className={`w-24 h-12 ${className}`}
    aria-hidden="true"
  >
    <path
      d="M8 14 C 14 48, 36 52, 46 34 C 52 24, 34 22, 36 36 C 39 54, 78 52, 110 30"
      stroke="#820b28"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M99 24 L 112 29 L 103 42"
      stroke="#820b28"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Selo roseta / flor recortado (inspirado nas Referências 1 e 2) com cores oficiais Aroma.
 */
const BADGE_PALETTE: Record<
  'wine' | 'caramel' | 'olive' | 'terracotta' | 'cream',
  { bg: string; text: string; sub: string }
> = {
  wine: { bg: '#820b28', text: '#f6efdd', sub: '#eddcc0' },
  caramel: { bg: '#c68e5b', text: '#2b0a03', sub: '#631a09' },
  olive: { bg: '#7e8b60', text: '#f6efdd', sub: '#f6efdd' },
  terracotta: { bg: '#924529', text: '#f6efdd', sub: '#eddcc0' },
  cream: { bg: '#f6efdd', text: '#820b28', sub: '#631a09' },
};

const SCALLOP_FLOWER_PATH = (() => {
  const cx = 50;
  const cy = 50;
  const petals = 12;
  const outerR = 48;
  const innerR = 40;
  const pts: string[] = [];

  for (let i = 0; i < petals; i++) {
    const a1 = (i * 2 * Math.PI) / petals;
    const aMid = ((i + 0.5) * 2 * Math.PI) / petals;
    const a2 = ((i + 1) * 2 * Math.PI) / petals;

    const x1 = cx + innerR * Math.cos(a1);
    const y1 = cy + innerR * Math.sin(a1);
    const xm = cx + outerR * Math.cos(aMid);
    const ym = cy + outerR * Math.sin(aMid);
    const x2 = cx + innerR * Math.cos(a2);
    const y2 = cy + innerR * Math.sin(a2);

    if (i === 0) pts.push(`M ${x1.toFixed(2)} ${y1.toFixed(2)}`);
    pts.push(`Q ${xm.toFixed(2)} ${ym.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`);
  }
  return `${pts.join(' ')} Z`;
})();

interface AromaScallopedBadgeProps {
  tone: 'wine' | 'caramel' | 'olive' | 'terracotta' | 'cream';
  title: string;
  subtitle?: string;
  sizeClass?: string;
  className?: string;
}

export const AromaScallopedBadge: React.FC<AromaScallopedBadgeProps> = ({
  tone,
  title,
  subtitle,
  sizeClass = 'w-24 h-24 sm:w-28 sm:h-28',
  className = '',
}) => {
  const palette = BADGE_PALETTE[tone];

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${sizeClass} ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full drop-shadow-[0_6px_14px_rgba(99,26,9,0.16)]"
        aria-hidden="true"
      >
        <path d={SCALLOP_FLOWER_PATH} fill={palette.bg} />
      </svg>
      <div className="relative z-10 px-2.5 text-center leading-tight">
        <div
          className="font-amarego text-base sm:text-lg leading-none"
          style={{ color: palette.text }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            className="font-montserrat text-[9px] sm:text-[10px] font-bold uppercase tracking-wider mt-1 leading-tight"
            style={{ color: palette.sub }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};
