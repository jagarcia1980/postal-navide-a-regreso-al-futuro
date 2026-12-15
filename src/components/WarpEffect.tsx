import React, { useEffect, useRef, useState } from 'react';
import { SevenSegDigit } from './SevenSegment';

interface WarpEffectProps {
  onComplete: () => void;
}

interface BoltSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
}

interface Bolt {
  segments: BoltSegment[];
  alpha: number;
  decay: number;
}

function generateLightningBolt(w: number, h: number): Bolt {
  const segments: BoltSegment[] = [];
  const fromLeft = Math.random() > 0.5;
  let x = fromLeft ? Math.random() * w * 0.25 : w - Math.random() * w * 0.25;
  let y = Math.random() * h * 0.25;

  const targetX = fromLeft ? w * (0.4 + Math.random() * 0.5) : w * (0.1 + Math.random() * 0.5);
  const targetY = h * (0.65 + Math.random() * 0.35);

  const steps = 14;
  for (let i = 0; i < steps; i++) {
    const t = (i + 1) / steps;
    const nextX =
      x + (targetX - x) * (1 / (steps - i)) + (Math.random() - 0.5) * (w * 0.12);
    const nextY =
      y + (targetY - y) * (1 / (steps - i)) + (Math.random() - 0.5) * (h * 0.06);

    segments.push({
      x1: x,
      y1: y,
      x2: nextX,
      y2: nextY,
      width: Math.max(1.5, 4 - t * 2),
    });

    // Random side branch
    if (Math.random() < 0.42) {
      let bx = nextX;
      let by = nextY;
      const bSteps = 4 + Math.floor(Math.random() * 4);
      const dirX = (Math.random() - 0.5) * 140;
      const dirY = 40 + Math.random() * 80;
      for (let b = 0; b < bSteps; b++) {
        const nbx = bx + dirX / bSteps + (Math.random() - 0.5) * 35;
        const nby = by + dirY / bSteps + (Math.random() - 0.5) * 20;
        segments.push({
          x1: bx,
          y1: by,
          x2: nbx,
          y2: nby,
          width: 1.4,
        });
        bx = nbx;
        by = nby;
      }
    }

    x = nextX;
    y = nextY;
  }

  return {
    segments,
    alpha: 1,
    decay: 0.045 + Math.random() * 0.04,
  };
}

const LEFT_STREAKS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 1.4) % 18}%`,
  height: `${18 + (i % 4) * 10}vh`,
  duration: `${0.28 + (i % 5) * 0.08}s`,
  delay: `${(i * 0.07) % 0.4}s`,
  color:
    i % 3 === 0
      ? 'from-transparent via-cyan-400 to-white'
      : i % 3 === 1
        ? 'from-transparent via-blue-500 to-cyan-200'
        : 'from-transparent via-orange-500 to-amber-200',
}));

const RIGHT_STREAKS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  right: `${(i * 1.4) % 18}%`,
  height: `${18 + (i % 4) * 10}vh`,
  duration: `${0.26 + (i % 5) * 0.08}s`,
  delay: `${(i * 0.06) % 0.35}s`,
  color:
    i % 3 === 0
      ? 'from-transparent via-cyan-400 to-white'
      : i % 3 === 1
        ? 'from-transparent via-sky-500 to-cyan-200'
        : 'from-transparent via-amber-500 to-yellow-100',
}));

export const WarpEffect: React.FC<WarpEffectProps> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [speed, setSpeed] = useState(0);
  const [flashPhase, setFlashPhase] = useState(false);

  // Speed ramp from 0 to 88 MPH and transition flash
  useEffect(() => {
    const start = performance.now();
    const totalDuration = 3600;
    const rampDuration = 2950;
    let rafId = 0;
    let completed = false;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / rampDuration);
      // Ease-in cubic curve for exhilarating acceleration to 88 MPH
      const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      const currentMph = Math.min(88, Math.round(eased * 88));
      setSpeed(currentMph);

      if (elapsed >= 3050) {
        setFlashPhase(true);
      }

      if (elapsed >= totalDuration && !completed) {
        completed = true;
        onComplete();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  // Blue lightning bolts canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const bolts: Bolt[] = [];
    let rafId = 0;
    let lastSpawn = 0;

    const render = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Spawn blue lightning bolts frequently
      if (now - lastSpawn > 130) {
        lastSpawn = now;
        const count = Math.random() > 0.45 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          bolts.push(generateLightningBolt(canvas.width, canvas.height));
        }
      }

      for (let i = bolts.length - 1; i >= 0; i--) {
        const bolt = bolts[i];
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Outer electric blue glow
        ctx.strokeStyle = `rgba(37, 150, 255, ${bolt.alpha * 0.85})`;
        ctx.shadowColor = '#00d8ff';
        ctx.shadowBlur = 22;
        for (const seg of bolt.segments) {
          ctx.lineWidth = seg.width * 2.4;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }

        // Bright white-cyan core
        ctx.strokeStyle = `rgba(224, 248, 255, ${bolt.alpha})`;
        ctx.shadowBlur = 8;
        for (const seg of bolt.segments) {
          ctx.lineWidth = seg.width * 0.9;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }
        ctx.restore();

        bolt.alpha -= bolt.decay;
        if (bolt.alpha <= 0) {
          bolts.splice(i, 1);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const speedStr = String(speed).padStart(2, '0');

  return (
    <div className="fixed inset-0 z-40 overflow-hidden bg-[#030714]/90 animate-warp-shake">
      {/* Lateral Neon Speed Lights - LEFT */}
      <div
        className="pointer-events-none fixed inset-y-0 left-0 w-24 sm:w-44 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/35 via-blue-600/15 to-transparent" />
        {LEFT_STREAKS.map((s) => (
          <div
            key={s.id}
            style={{
              left: s.left,
              height: s.height,
              animation: `neonStreakLeft ${s.duration} linear ${s.delay} infinite`,
            }}
            className={`absolute top-0 w-1.5 sm:w-2 rounded-full bg-gradient-to-b ${s.color} shadow-[0_0_16px_rgba(34,211,238,0.95)]`}
          />
        ))}
      </div>

      {/* Lateral Neon Speed Lights - RIGHT */}
      <div
        className="pointer-events-none fixed inset-y-0 right-0 w-24 sm:w-44 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-gradient-to-l from-cyan-500/35 via-blue-600/15 to-transparent" />
        {RIGHT_STREAKS.map((s) => (
          <div
            key={s.id}
            style={{
              right: s.right,
              height: s.height,
              animation: `neonStreakRight ${s.duration} linear ${s.delay} infinite`,
            }}
            className={`absolute top-0 w-1.5 sm:w-2 rounded-full bg-gradient-to-b ${s.color} shadow-[0_0_16px_rgba(34,211,238,0.95)]`}
          />
        ))}
      </div>

      {/* Blue Lightning Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 w-full h-full z-10"
        aria-hidden="true"
      />

      {/* Speedometer HUD */}
      <div className="relative z-20 h-full w-full flex flex-col items-center justify-center px-4 text-center">
        <div className="bg-zinc-950/90 border-2 border-cyan-400/70 rounded-lg px-8 py-6 shadow-[0_0_45px_rgba(6,182,212,0.5)]">
          <p className="font-pixel text-[11px] sm:text-xs text-cyan-300 tracking-widest mb-4">
            CONDENSADOR DE FLUZO ACTIVADO
          </p>
          <div className="flex items-end justify-center gap-3">
            <div className="bg-black border-2 border-zinc-700 px-4 py-2.5 flex items-center gap-1.5 shadow-inner">
              <SevenSegDigit
                char={speedStr[0]}
                color="red"
                className="w-10 h-16 sm:w-14 sm:h-24"
              />
              <SevenSegDigit
                char={speedStr[1]}
                color="red"
                className="w-10 h-16 sm:w-14 sm:h-24"
              />
            </div>
            <span className="font-pixel text-lg sm:text-2xl text-amber-400 pb-2">
              MPH
            </span>
          </div>
          <p className="mt-4 font-retro text-sm sm:text-base font-bold text-cyan-200 tracking-wider uppercase">
            {speed <= 60
              ? 'VIAJE EN EL TIEMPO INICIADO.. ¡Acelera hasta 88 MILLAS POR HORA! '
              : 'ERROR! Sobrecarga en el sistema. Abortando...'}
          </p>
        </div>
      </div>

      {/* Final White-Blue Time Jump Flash Transition */}
      <div
        className={`pointer-events-none fixed inset-0 z-30 bg-gradient-to-b from-white via-cyan-100 to-blue-300 transition-opacity duration-500 ${
          flashPhase ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
