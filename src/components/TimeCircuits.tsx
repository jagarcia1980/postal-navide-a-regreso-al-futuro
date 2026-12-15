import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Zap } from 'lucide-react';
import { AlphaSegChar, LedColorScheme, SevenSegDigit } from './SevenSegment';
import { soundEngine } from '../utils/soundEngine';

const MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
] as const;

export interface DestinationDate {
  monthIndex: number; // 0..11
  day: number; // 1..31
  year: number; // 1885..2099
}

interface TimeCircuitsProps {
  destination: DestinationDate;
  onChangeDestination: (next: DestinationDate) => void;
  onAccelerate: () => void;
}

interface CircuitRowProps {
  label: string;
  color: LedColorScheme;
  month: string;
  day: string;
  year: string;
  hour: string;
  minute: string;
  isPm: boolean;
  colonOn?: boolean;
  editable?: boolean;
  onStepMonth?: (delta: number) => void;
  onStepDay?: (delta: number) => void;
  onStepYear?: (delta: number) => void;
}

const getDaysInMonth = (year: number, monthIndex: number): number => {
  return new Date(year, monthIndex + 1, 0).getDate();
};

const pad2 = (n: number): string => String(n).padStart(2, '0');
const pad4 = (n: number): string => String(Math.max(0, Math.min(9999, n))).padStart(4, '0');

interface HoldStepperProps {
  label: string;
  onStep: (delta: number) => void;
}

const HoldStepper: React.FC<HoldStepperProps> = ({ label, onStep }) => {
  const intervalRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const stopHold = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => stopHold, []);

  const startHold = (delta: number) => {
    stopHold();
    onStep(delta);
    timeoutRef.current = window.setTimeout(() => {
      intervalRef.current = window.setInterval(() => {
        onStep(delta);
      }, 95);
    }, 320);
  };

  return (
    <div className="flex items-center justify-center gap-1.5 mt-1.5">
      <button
        type="button"
        aria-label={`Disminuir ${label}`}
        onPointerDown={(e) => {
          e.preventDefault();
          startHold(-1);
        }}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onStep(-1);
          }
        }}
        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded bg-zinc-800 hover:bg-zinc-700 active:bg-red-900/70 text-zinc-200 border border-zinc-600/80 shadow-inner transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer select-none"
      >
        <ChevronDown className="w-5 h-5" />
      </button>
      <button
        type="button"
        aria-label={`Aumentar ${label}`}
        onPointerDown={(e) => {
          e.preventDefault();
          startHold(1);
        }}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onStep(1);
          }
        }}
        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded bg-zinc-800 hover:bg-zinc-700 active:bg-red-900/70 text-zinc-200 border border-zinc-600/80 shadow-inner transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer select-none"
      >
        <ChevronUp className="w-5 h-5" />
      </button>
    </div>
  );
};

const CircuitRow: React.FC<CircuitRowProps> = ({
  label,
  color,
  month,
  day,
  year,
  hour,
  minute,
  isPm,
  colonOn = true,
  editable = false,
  onStepMonth,
  onStepDay,
  onStepYear,
}) => {
  const dotColor =
    color === 'red'
      ? { on: 'bg-[#ff4b1f] shadow-[0_0_8px_#ff4b1f]', off: 'bg-[#2e0d06]' }
      : color === 'green'
        ? { on: 'bg-[#3dff4e] shadow-[0_0_8px_#3dff4e]', off: 'bg-[#08260c]' }
        : { on: 'bg-[#ffbd2e] shadow-[0_0_8px_#ffbd2e]', off: 'bg-[#2b1e05]' };

  return (
    <div className="brushed-metal relative rounded-sm border-t border-white/25 border-b-2 border-black/80 px-2.5 py-2.5 sm:px-5 sm:py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
      {/* Main Columns */}
      <div className="flex flex-wrap sm:flex-nowrap items-start justify-center gap-2 sm:gap-3.5">
        {/* MONTH */}
        <div className="flex flex-col items-center">
          <div className="bg-[#7b1919] border border-red-950/90 px-2.5 py-0.5 mb-1 shadow-sm">
            <span className="block text-[10px] sm:text-xs font-bold tracking-[0.14em] text-white leading-none">
              MONTH
            </span>
          </div>
          <div className="bg-[#08090b] border-2 border-zinc-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.95)] px-2 py-1.5 flex items-center gap-0.5 sm:gap-1">
            {month.split('').map((ch, idx) => (
              <AlphaSegChar
                key={idx}
                char={ch}
                color={color}
                className="w-5 h-9 sm:w-7 sm:h-11 md:w-8 md:h-12"
              />
            ))}
          </div>
          {editable && onStepMonth && (
            <HoldStepper label="mes" onStep={onStepMonth} />
          )}
        </div>

        {/* DAY */}
        <div className="flex flex-col items-center">
          <div className="bg-[#7b1919] border border-red-950/90 px-2.5 py-0.5 mb-1 shadow-sm">
            <span className="block text-[10px] sm:text-xs font-bold tracking-[0.14em] text-white leading-none">
              DAY
            </span>
          </div>
          <div className="bg-[#08090b] border-2 border-zinc-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.95)] px-2 py-1.5 flex items-center gap-0.5 sm:gap-1">
            {day.split('').map((ch, idx) => (
              <SevenSegDigit
                key={idx}
                char={ch}
                color={color}
                className="w-5 h-9 sm:w-7 sm:h-11 md:w-8 md:h-12"
              />
            ))}
          </div>
          {editable && onStepDay && <HoldStepper label="día" onStep={onStepDay} />}
        </div>

        {/* YEAR */}
        <div className="flex flex-col items-center">
          <div className="bg-[#7b1919] border border-red-950/90 px-3 py-0.5 mb-1 shadow-sm">
            <span className="block text-[10px] sm:text-xs font-bold tracking-[0.14em] text-white leading-none">
              YEAR
            </span>
          </div>
          <div className="bg-[#08090b] border-2 border-zinc-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.95)] px-2 py-1.5 flex items-center gap-0.5 sm:gap-1">
            {year.split('').map((ch, idx) => (
              <SevenSegDigit
                key={idx}
                char={ch}
                color={color}
                className="w-5 h-9 sm:w-7 sm:h-11 md:w-8 md:h-12"
              />
            ))}
          </div>
          {editable && onStepYear && (
            <HoldStepper label="año" onStep={onStepYear} />
          )}
        </div>

        {/* AM / PM + HOUR : MIN */}
        <div className="flex items-start gap-1.5 sm:gap-2">
          {/* AM / PM indicator */}
          <div className="flex flex-col items-center justify-center pt-5 sm:pt-6 gap-1.5">
            <div className="flex flex-col items-center gap-0.5">
              <div className="bg-[#7b1919] px-1 py-0.5">
                <span className="block text-[8px] sm:text-[9px] font-bold text-white leading-none">
                  AM
                </span>
              </div>
              <span
                className={`w-2.5 h-2.5 rounded-full transition-colors ${
                  !isPm ? dotColor.on : dotColor.off
                }`}
              />
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <div className="bg-[#7b1919] px-1 py-0.5">
                <span className="block text-[8px] sm:text-[9px] font-bold text-white leading-none">
                  PM
                </span>
              </div>
              <span
                className={`w-2.5 h-2.5 rounded-full transition-colors ${
                  isPm ? dotColor.on : dotColor.off
                }`}
              />
            </div>
          </div>

          {/* HOUR */}
          <div className="flex flex-col items-center">
            <div className="bg-[#7b1919] border border-red-950/90 px-2 py-0.5 mb-1 shadow-sm">
              <span className="block text-[10px] sm:text-xs font-bold tracking-[0.14em] text-white leading-none">
                HOUR
              </span>
            </div>
            <div className="bg-[#08090b] border-2 border-zinc-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.95)] px-2 py-1.5 flex items-center gap-0.5 sm:gap-1">
              {hour.split('').map((ch, idx) => (
                <SevenSegDigit
                  key={idx}
                  char={ch}
                  color={color}
                  className="w-5 h-9 sm:w-7 sm:h-11 md:w-8 md:h-12"
                />
              ))}
            </div>
          </div>

          {/* Colon */}
          <div
            className="flex flex-col justify-center gap-3 pt-8 sm:pt-9 px-0.5"
            aria-hidden="true"
          >
            <span
              className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full ${
                colonOn ? dotColor.on : dotColor.off
              }`}
            />
            <span
              className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full ${
                colonOn ? dotColor.on : dotColor.off
              }`}
            />
          </div>

          {/* MIN */}
          <div className="flex flex-col items-center">
            <div className="bg-[#7b1919] border border-red-950/90 px-2.5 py-0.5 mb-1 shadow-sm">
              <span className="block text-[10px] sm:text-xs font-bold tracking-[0.14em] text-white leading-none">
                MIN
              </span>
            </div>
            <div className="bg-[#08090b] border-2 border-zinc-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.95)] px-2 py-1.5 flex items-center gap-0.5 sm:gap-1">
              {minute.split('').map((ch, idx) => (
                <SevenSegDigit
                  key={idx}
                  char={ch}
                  color={color}
                  className="w-5 h-9 sm:w-7 sm:h-11 md:w-8 md:h-12"
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Embossed Label Plate */}
      <div className="mt-2.5 flex justify-center">
        <div className="bg-[#0d0e11] border border-zinc-600/60 px-4 py-0.5 shadow-md">
          <span className="block text-[11px] sm:text-xs font-bold tracking-[0.22em] text-zinc-100 uppercase">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
};

export const TimeCircuits: React.FC<TimeCircuitsProps> = ({
  destination,
  onChangeDestination,
  onAccelerate,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 500);
    return () => window.clearInterval(id);
  }, []);

  const stepMonth = (delta: number) => {
    soundEngine.playKeypadBeep(980);
    const nextMonth = (destination.monthIndex + delta + 12) % 12;
    const maxDays = getDaysInMonth(destination.year, nextMonth);
    onChangeDestination({
      ...destination,
      monthIndex: nextMonth,
      day: Math.min(destination.day, maxDays),
    });
  };

  const stepDay = (delta: number) => {
    soundEngine.playKeypadBeep(1080);
    const maxDays = getDaysInMonth(destination.year, destination.monthIndex);
    let nextDay = destination.day + delta;
    if (nextDay > maxDays) nextDay = 1;
    if (nextDay < 1) nextDay = maxDays;
    onChangeDestination({
      ...destination,
      day: nextDay,
    });
  };

  const stepYear = (delta: number) => {
    soundEngine.playKeypadBeep(860);
    const nextYear = Math.max(1885, Math.min(2099, destination.year + delta));
    const maxDays = getDaysInMonth(nextYear, destination.monthIndex);
    onChangeDestination({
      ...destination,
      year: nextYear,
      day: Math.min(destination.day, maxDays),
    });
  };

  // Format system current time for middle row (PRESENT TIME)
  const sysMonth = MONTHS[now.getMonth()];
  const sysDay = pad2(now.getDate());
  const sysYear = pad4(now.getFullYear());
  const rawHour = now.getHours();
  const sysIsPm = rawHour >= 12;
  const sysHour12 = pad2(rawHour % 12 === 0 ? 12 : rawHour % 12);
  const sysMin = pad2(now.getMinutes());
  const colonBlink = now.getMilliseconds() < 500;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center gap-6 px-3 py-4">
      {/* Header instruction */}
      <div className="text-center max-w-2xl">
        <p className="font-pixel text-xs sm:text-sm text-amber-300 tracking-wide leading-relaxed">
          CONFIGURA LA FECHA DE DESTINO EN EL PANEL SUPERIOR Y PULSA EN <Zap className="w-5 h-5 fill-zinc-950 transition-transform group-hover:scale-110" /> ACELERAR! 
        </p>
      </div>

      {/* Triple DeLorean Time Circuits Enclosure */}
      <div className="w-full bg-zinc-900 p-2 sm:p-3 rounded-md border-4 border-zinc-700 shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col gap-2">
        {/* TOP ROW: DESTINATION TIME (Editable, Red LEDs) */}
        <CircuitRow
          label="DESTINATION TIME"
          color="red"
          month={MONTHS[destination.monthIndex]}
          day={pad2(destination.day)}
          year={pad4(destination.year)}
          hour="01"
          minute="21"
          isPm={false}
          editable
          onStepMonth={stepMonth}
          onStepDay={stepDay}
          onStepYear={stepYear}
        />

        {/* MIDDLE ROW: PRESENT TIME (Live System Date & Time, Green LEDs) */}
        <CircuitRow
          label="PRESENT TIME"
          color="green"
          month={sysMonth}
          day={sysDay}
          year={sysYear}
          hour={sysHour12}
          minute={sysMin}
          isPm={sysIsPm}
          colonOn={colonBlink}
        />

        {/* BOTTOM ROW: LAST TIME DEPARTED (Static ornamental matching reference image, Amber LEDs) */}
        <CircuitRow
          label="LAST TIME DEPARTED"
          color="amber"
          month="OCT"
          day="26"
          year="1985"
          hour="01"
          minute="20"
          isPm={false}
        />
      </div>

      {/* Accelerate Button */}
      <div className="flex flex-col items-center gap-2 pt-1">
        <button
          type="button"
          onClick={onAccelerate}
          className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 min-h-[56px] rounded-md bg-gradient-to-b from-amber-400 via-orange-500 to-red-600 text-zinc-950 font-pixel text-sm sm:text-base tracking-wider border-2 border-amber-200 shadow-[0_0_28px_rgba(249,115,22,0.75)] hover:shadow-[0_0_40px_rgba(251,191,36,0.95)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-white cursor-pointer whitespace-nowrap shrink-0"
        >
          <Zap className="w-5 h-5 fill-zinc-950 transition-transform group-hover:scale-110" />
          <span>Acelerar</span>
          <Zap className="w-5 h-5 fill-zinc-950 transition-transform group-hover:scale-110" />
        </button>
      </div>
    </div>
  );
};
