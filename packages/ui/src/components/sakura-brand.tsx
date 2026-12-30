import { cn } from '../lib/utils.js';

export const SAKURA_BRAND = {
  name: 'SAKURA',
  fullName: 'Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi',
  organization: 'Sakamoto Center',
} as const;

export interface SakuraLogoProps {
  /** Pixel width & height of the square logo emblem. */
  size?: number;
  /** 'tile' includes the white rounded squircle frame; 'mark' renders the bare emblem. */
  variant?: 'tile' | 'mark';
  className?: string;
}

const PETAL_PATH =
  'M 256 226 C 216 196 178 148 188 100 C 195 66 222 54 244 68 L 256 84 L 268 68 C 290 54 317 66 324 100 C 334 148 296 196 256 226 Z';

const PETAL_SPECS = [
  { angle: 0, fill: '#E63956' },
  { angle: 72, fill: '#0B62B8' },
  { angle: 144, fill: '#BE3B57' },
  { angle: 216, fill: '#BE3B57' },
  { angle: 288, fill: '#0B62B8' },
] as const;

const STAR_POINTS =
  '256.0,200.0 270.7,235.8 309.3,238.7 279.8,263.7 288.9,301.3 256.0,281.0 223.1,301.3 232.2,263.7 202.7,238.7 241.3,235.8';

export function SakuraLogo({ size = 40, variant = 'tile', className }: SakuraLogoProps) {
  const emblemScale = variant === 'tile' ? 0.9 : 1;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      fill="none"
      role="img"
      aria-label={`${SAKURA_BRAND.name} — ${SAKURA_BRAND.fullName}`}
      className={cn('shrink-0', className)}
    >
      {variant === 'tile' && (
        <rect
          x="4"
          y="4"
          width="504"
          height="504"
          rx="112"
          fill="#FFFFFF"
          stroke="#E5E7EB"
          strokeWidth="8"
        />
      )}
      <g transform={`translate(256 256) scale(${emblemScale}) translate(-256 -256)`}>
        {PETAL_SPECS.map(({ angle, fill }) => (
          <path
            key={angle}
            d={PETAL_PATH}
            fill={fill}
            transform={`rotate(${angle} 256 256)`}
          />
        ))}
        <circle cx="256" cy="256" r="76" fill="#FFFFFF" />
        <polygon
          points={STAR_POINTS}
          fill="#FACC15"
          stroke="#F59E0B"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <circle cx="256" cy="256" r="10" fill="#FFFFFF" />
      </g>
    </svg>
  );
}
