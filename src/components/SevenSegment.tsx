import React from 'react';

export type LedColorScheme = 'red' | 'green' | 'amber';

const COLOR_MAP: Record<
  LedColorScheme,
  {
    on: string;
    off: string;
    glow: string;
  }
> = {
  red: {
    on: '#ff4b1f',
    off: '#2e0d06',
    glow: 'drop-shadow(0 0 5px rgba(255, 75, 31, 0.9))',
  },
  green: {
    on: '#3dff4e',
    off: '#08260c',
    glow: 'drop-shadow(0 0 5px rgba(61, 255, 78, 0.85))',
  },
  amber: {
    on: '#ffbd2e',
    off: '#2b1e05',
    glow: 'drop-shadow(0 0 5px rgba(255, 189, 46, 0.85))',
  },
};

// 7-segment bitmask: [a, b, c, d, e, f, g]
const DIGIT_MAP: Record<string, number[]> = {
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
  ' ': [0, 0, 0, 0, 0, 0, 0],
};

// 14-segment alphanumeric map for month names (JAN..DEC):
// Segments:
// 0: top (a)
// 1: top-right (b)
// 2: bottom-right (c)
// 3: bottom (d)
// 4: bottom-left (e)
// 5: top-left (f)
// 6: mid-left (g1)
// 7: mid-right (g2)
// 8: diag top-left -> center (h)
// 9: vertical top-center (i)
// 10: diag top-right -> center (j)
// 11: diag bottom-left -> center (k)
// 12: vertical bottom-center (l)
// 13: diag bottom-right -> center (m)
const ALPHA_MAP: Record<string, number[]> = {
  A: [1, 1, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0],
  B: [1, 1, 1, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0],
  C: [1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0],
  D: [1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0],
  E: [1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0],
  F: [1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0],
  G: [1, 0, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0],
  H: [0, 1, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0],
  I: [1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0],
  J: [0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  K: [0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0, 1],
  L: [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0],
  M: [0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0],
  N: [0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 1],
  O: [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0],
  P: [1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0],
  R: [1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1],
  S: [1, 0, 1, 1, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0],
  T: [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0],
  U: [0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0],
  V: [0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0],
  Y: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0],
};

interface SevenSegDigitProps {
  char: string;
  color: LedColorScheme;
  className?: string;
}

export const SevenSegDigit: React.FC<SevenSegDigitProps> = ({
  char,
  color,
  className = 'w-6 h-10 sm:w-7 sm:h-12',
}) => {
  const palette = COLOR_MAP[color];
  const segs = DIGIT_MAP[char] ?? DIGIT_MAP[' '];

  const getFill = (idx: number) => (segs[idx] ? palette.on : palette.off);
  const getFilter = (idx: number) => (segs[idx] ? palette.glow : undefined);

  return (
    <svg
      viewBox="0 0 36 60"
      className={`${className} -skew-x-[7deg]`}
      aria-hidden="true"
    >
      {/* a (top) */}
      <polygon
        points="6,4 30,4 26,9 10,9"
        fill={getFill(0)}
        style={{ filter: getFilter(0) }}
      />
      {/* b (top-right) */}
      <polygon
        points="31,5 31,28 26,25 26,10"
        fill={getFill(1)}
        style={{ filter: getFilter(1) }}
      />
      {/* c (bottom-right) */}
      <polygon
        points="31,32 31,55 26,50 26,35"
        fill={getFill(2)}
        style={{ filter: getFilter(2) }}
      />
      {/* d (bottom) */}
      <polygon
        points="6,56 30,56 26,51 10,51"
        fill={getFill(3)}
        style={{ filter: getFilter(3) }}
      />
      {/* e (bottom-left) */}
      <polygon
        points="5,32 5,55 10,50 10,35"
        fill={getFill(4)}
        style={{ filter: getFilter(4) }}
      />
      {/* f (top-left) */}
      <polygon
        points="5,5 5,28 10,25 10,10"
        fill={getFill(5)}
        style={{ filter: getFilter(5) }}
      />
      {/* g (middle) */}
      <polygon
        points="6,30 10,27 26,27 30,30 26,33 10,33"
        fill={getFill(6)}
        style={{ filter: getFilter(6) }}
      />
    </svg>
  );
};

interface AlphaSegCharProps {
  char: string;
  color: LedColorScheme;
  className?: string;
}

export const AlphaSegChar: React.FC<AlphaSegCharProps> = ({
  char,
  color,
  className = 'w-6 h-10 sm:w-7 sm:h-12',
}) => {
  const palette = COLOR_MAP[color];
  const segs = ALPHA_MAP[char.toUpperCase()] ?? Array(14).fill(0);

  const strokeProps = (idx: number) => ({
    stroke: segs[idx] ? palette.on : palette.off,
    strokeWidth: 4.1,
    strokeLinecap: 'round' as const,
    style: segs[idx] ? { filter: palette.glow } : undefined,
  });

  return (
    <svg
      viewBox="0 0 40 60"
      className={`${className} -skew-x-[7deg]`}
      aria-hidden="true"
    >
      {/* 0: top */}
      <line x1="7" y1="6" x2="33" y2="6" {...strokeProps(0)} />
      {/* 1: top-right */}
      <line x1="34" y1="8" x2="34" y2="27" {...strokeProps(1)} />
      {/* 2: bottom-right */}
      <line x1="34" y1="33" x2="34" y2="52" {...strokeProps(2)} />
      {/* 3: bottom */}
      <line x1="7" y1="54" x2="33" y2="54" {...strokeProps(3)} />
      {/* 4: bottom-left */}
      <line x1="6" y1="33" x2="6" y2="52" {...strokeProps(4)} />
      {/* 5: top-left */}
      <line x1="6" y1="8" x2="6" y2="27" {...strokeProps(5)} />
      {/* 6: mid-left */}
      <line x1="8" y1="30" x2="18" y2="30" {...strokeProps(6)} />
      {/* 7: mid-right */}
      <line x1="22" y1="30" x2="32" y2="30" {...strokeProps(7)} />
      {/* 8: diag top-left */}
      <line x1="10" y1="10" x2="18" y2="26" {...strokeProps(8)} />
      {/* 9: center-top vertical */}
      <line x1="20" y1="8" x2="20" y2="26" {...strokeProps(9)} />
      {/* 10: diag top-right */}
      <line x1="30" y1="10" x2="22" y2="26" {...strokeProps(10)} />
      {/* 11: diag bottom-left */}
      <line x1="18" y1="34" x2="10" y2="50" {...strokeProps(11)} />
      {/* 12: center-bottom vertical */}
      <line x1="20" y1="34" x2="20" y2="52" {...strokeProps(12)} />
      {/* 13: diag bottom-right */}
      <line x1="22" y1="34" x2="30" y2="50" {...strokeProps(13)} />
    </svg>
  );
};
