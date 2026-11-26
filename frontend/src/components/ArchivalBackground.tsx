import React from 'react';

interface ArchivalBackgroundProps {
  className?: string;
  opacity?: string;
}

export const ArchivalBackground: React.FC<ArchivalBackgroundProps> = ({
  className = '',
  opacity = 'opacity-[0.115]'
}) => {
  return (
    <div
      className={`fixed inset-0 pointer-events-none z-0 ${className}`}
      style={{
        maskImage: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,1) 48%, rgba(0,0,0,0.72) 82%, rgba(0,0,0,0.35) 100%)',
        WebkitMaskImage: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,1) 48%, rgba(0,0,0,0.72) 82%, rgba(0,0,0,0.35) 100%)'
      }}
      aria-hidden="true"
    >
      <svg className={`w-full h-full ${opacity}`} xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="archival-symbols-pattern"
            width="260"
            height="260"
            patternUnits="userSpaceOnUse"
          >
            {/* 1. SÍMBOLO Σ (Sumatoria / Totalización Contable) */}
            <text
              x="26"
              y="46"
              fontFamily="'Cinzel', Georgia, serif"
              fontSize="24"
              fontWeight="900"
              fill="#6B5C4B"
            >
              Σ
            </text>

            {/* 2. ESQUEMA DE LIBRO MAYOR / CUENTA T (Debe | Haber con partidas nítidas) */}
            <g transform="translate(148, 22)">
              {/* Título de cuenta T */}
              <text
                x="5"
                y="10"
                fontFamily="'Cinzel', Georgia, serif"
                fontSize="8.5"
                fontWeight="900"
                fill="#6B5C4B"
              >
                D
              </text>
              <text
                x="28"
                y="10"
                fontFamily="'Cinzel', Georgia, serif"
                fontSize="8.5"
                fontWeight="900"
                fill="#6B5C4B"
              >
                H
              </text>
              {/* Barra horizontal superior */}
              <line
                x1="0"
                y1="14"
                x2="44"
                y2="14"
                stroke="#6B5C4B"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              {/* Eje vertical separador */}
              <line
                x1="22"
                y1="14"
                x2="22"
                y2="46"
                stroke="#6B5C4B"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              {/* Asientos débito (D) */}
              <line
                x1="4"
                y1="23"
                x2="17"
                y2="23"
                stroke="#6B5C4B"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <line
                x1="4"
                y1="32"
                x2="15"
                y2="32"
                stroke="#6B5C4B"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Asientos crédito (H) */}
              <line
                x1="26"
                y1="25"
                x2="39"
                y2="25"
                stroke="#6B5C4B"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <line
                x1="26"
                y1="36"
                x2="37"
                y2="36"
                stroke="#6B5C4B"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>

            {/* 3. BALANZA DE EQUILIBRIO CONTABLE (Partida Doble) */}
            <g transform="translate(26, 102)">
              {/* Brazo horizontal equilibrado */}
              <line
                x1="0"
                y1="8"
                x2="30"
                y2="8"
                stroke="#6B5C4B"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              {/* Mástil central */}
              <line
                x1="15"
                y1="0"
                x2="15"
                y2="23"
                stroke="#6B5C4B"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              {/* Base de la balanza */}
              <line
                x1="8"
                y1="23"
                x2="22"
                y2="23"
                stroke="#6B5C4B"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              {/* Platos nivelados (Activo = Pasivo + Patrimonio) */}
              <path d="M 0 8 L 4.5 15 L -4.5 15 Z" fill="#6B5C4B" />
              <path d="M 30 8 L 34.5 15 L 25.5 15 Z" fill="#6B5C4B" />
            </g>

            {/* 4. SÍMBOLO Δ (Delta / Variación de Balanza de Comprobación) */}
            <text
              x="116"
              y="118"
              fontFamily="'Cinzel', Georgia, serif"
              fontSize="22"
              fontWeight="900"
              fill="#6B5C4B"
            >
              Δ
            </text>

            {/* 5. PARÁMETROS ESTADÍSTICOS: μ (Media) y σ (Desviación) */}
            <text
              x="184"
              y="118"
              fontFamily="Georgia, serif"
              fontSize="20"
              fontStyle="italic"
              fontWeight="800"
              fill="#6B5C4B"
            >
              μ
            </text>
            <text
              x="226"
              y="152"
              fontFamily="Georgia, serif"
              fontSize="20"
              fontStyle="italic"
              fontWeight="800"
              fill="#6B5C4B"
            >
              σ
            </text>

            {/* 6. GRÁFICO ESTADÍSTICO DE BARRAS CON EJE BASE */}
            <g transform="translate(32, 178)">
              <rect x="0" y="14" width="5.5" height="16" rx="1" fill="#6B5C4B" />
              <rect x="8.5" y="4" width="5.5" height="26" rx="1" fill="#6B5C4B" />
              <rect x="17" y="9" width="5.5" height="21" rx="1" fill="#6B5C4B" />
              <line
                x1="-3"
                y1="30"
                x2="27"
                y2="30"
                stroke="#6B5C4B"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </g>

            {/* 7. LÍNEA DE TENDENCIA FINANCIERA CON NODOS */}
            <g transform="translate(130, 184)">
              <polyline
                points="0,21 10,12 21,16 34,3"
                fill="none"
                stroke="#6B5C4B"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="0" cy="21" r="2.2" fill="#6B5C4B" />
              <circle cx="10" cy="12" r="2.2" fill="#6B5C4B" />
              <circle cx="21" cy="16" r="2.2" fill="#6B5C4B" />
              <circle cx="34" cy="3" r="2.8" fill="#6B5C4B" />
            </g>

            {/* 8. SÍMBOLO % (Ratios Financieros / Márgenes) */}
            <text
              x="210"
              y="226"
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              fontSize="19"
              fontWeight="900"
              fill="#6B5C4B"
            >
              %
            </text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#archival-symbols-pattern)" />
      </svg>
    </div>
  );
};
