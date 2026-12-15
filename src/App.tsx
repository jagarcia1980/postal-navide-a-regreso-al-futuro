import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX, RotateCcw, Sparkles } from 'lucide-react';
import { TimeCircuits, DestinationDate } from './components/TimeCircuits';
import { WarpEffect } from './components/WarpEffect';
import { MEDIA_URLS, soundEngine } from './utils/soundEngine';

type GameStage =
  | 'SPLASH'
  | 'DIALOG_1'
  | 'DIALOG_2'
  | 'TIME_CIRCUITS'
  | 'WARP'
  | 'VIDEO'
  | 'POSTCARD';

const DIALOG_1_TEXT = 'Marty, tienes que venir conmigo, el futuro está en peligro!';
const DIALOG_2_TEXT = 'Debo viajar al pasado y salvar la navidad, prepara el Delorean y dame la señal para salir quemando ruedas!';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}

const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-slate-700/60 p-6 text-center">
        <Sparkles className="w-8 h-8 text-amber-400 mb-3" />
        <p className="font-pixel text-xs text-amber-200">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};

interface RetroTypewriterProps {
  text: string;
}

const RetroTypewriter: React.FC<RetroTypewriterProps> = ({ text }) => {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    setVisibleCount(0);
    const id = window.setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= text.length) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 1;
      });
    }, 22);
    return () => window.clearInterval(id);
  }, [text]);

  const isDone = visibleCount >= text.length;

  return (
    <p
      onClick={() => setVisibleCount(text.length)}
      className="font-retro text-lg sm:text-2xl font-bold text-white leading-snug tracking-wide cursor-pointer select-none"
    >
      {text.slice(0, visibleCount)}
      {!isDone && (
        <span className="inline-block w-2.5 h-5 bg-amber-400 ml-1 align-middle animate-pulse" />
      )}
    </p>
  );
};

export default function App() {
  const [stage, setStage] = useState<GameStage>('SPLASH');
  const [isMuted, setIsMuted] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [destination, setDestination] = useState<DestinationDate>({
    monthIndex: 11, // DEC
    day: 25,
    year: 1985,
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stageRef = useRef<GameStage>(stage);
  stageRef.current = stage;

  // Attempt to start intro music immediately on mount and unlock on first user interaction
  useEffect(() => {
    let mounted = true;

    const tryStartIntroMusic = async () => {
      if (
        stageRef.current === 'VIDEO' ||
        stageRef.current === 'POSTCARD'
      ) {
        return;
      }
      const played = await soundEngine.playTrack(MEDIA_URLS.musicIntro, true);
      if (mounted) {
        setAudioBlocked(!played);
      }
    };

    tryStartIntroMusic();

    const handleFirstGesture = async () => {
      if (
        stageRef.current === 'VIDEO' ||
        stageRef.current === 'POSTCARD'
      ) {
        await soundEngine.resumeIfNeeded();
      } else {
        const played = await soundEngine.playTrack(MEDIA_URLS.musicIntro, true);
        if (mounted && played) {
          setAudioBlocked(false);
        }
      }
    };

    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });

    return () => {
      mounted = false;
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  // Splash auto-advance after 3.5 seconds
  useEffect(() => {
    if (stage !== 'SPLASH') return;
    const timer = window.setTimeout(() => {
      setStage('DIALOG_1');
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  // Video stage: stop and switch to full-window postcard on video end OR after 10 seconds
  useEffect(() => {
    if (stage !== 'VIDEO') return;

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.currentTime = 0;
      videoEl.volume = 1;
      videoEl.muted = isMutedRef.current;
      videoEl.play().catch(() => {
        // Fallback only if the browser strictly blocks unmuted playback
        videoEl.muted = true;
        videoEl.play().catch(() => {});
      });
    }

    const finishTimer = window.setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.pause();
      }
      setStage('POSTCARD');
    }, 10000);

    return () => {
      window.clearTimeout(finishTimer);
      if (videoEl) {
        videoEl.pause();
      }
    };
  }, [stage]);

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
    if (!nextMuted) {
      soundEngine.resumeIfNeeded();
    }
  };

  const handleSplashAdvance = () => {
    soundEngine.playTrack(MEDIA_URLS.musicIntro, true).then((ok) => {
      if (ok) setAudioBlocked(false);
    });
    soundEngine.playKeypadBeep(880);
    setStage('DIALOG_1');
  };

  const handleAcceptMission = () => {
    soundEngine.playTrack(MEDIA_URLS.musicIntro, true).then((ok) => {
      if (ok) setAudioBlocked(false);
    });
    soundEngine.playAcceptChime();
    setStage('DIALOG_2');
  };

  const handleStartDelorean = () => {
    soundEngine.playTrack(MEDIA_URLS.musicIntro, true).then((ok) => {
      if (ok) setAudioBlocked(false);
    });
    soundEngine.playKeypadBeep(1040);
    setStage('TIME_CIRCUITS');
  };

  const handleAccelerate = () => {
    soundEngine.playDeloreanAcceleration(3.6);
    setStage('WARP');
  };

  const handleWarpComplete = useCallback(() => {
    soundEngine.playTrack(MEDIA_URLS.musicFinal, true);
    setStage('VIDEO');
  }, []);

  const handleVideoEnd = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setStage('POSTCARD');
  };

  const handleReplay = () => {
    soundEngine.playKeypadBeep(920);
    soundEngine.playTrack(MEDIA_URLS.musicIntro, true);
    setStage('SPLASH');
  };

  return (
    <div className="relative min-h-screen w-full bg-[#07090f] text-slate-100 overflow-hidden flex flex-col">
      {/* Subtle CRT scanline texture */}
      <div
        className="pointer-events-none fixed inset-0 z-50 crt-scanlines opacity-20"
        aria-hidden="true"
      />

      {/* Audio toggle button (clean single floating control) */}
      <div className="fixed top-3 right-3 z-50 flex items-center gap-2">
        {audioBlocked && stage !== 'POSTCARD' && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playTrack(MEDIA_URLS.musicIntro, true).then((ok) => {
                if (ok) setAudioBlocked(false);
              });
            }}
            className="min-h-[40px] px-3 py-1.5 rounded bg-amber-500/90 hover:bg-amber-400 text-zinc-950 font-retro text-xs font-bold tracking-wide shadow-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Activar sonido
          </button>
        )}
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Activar música y efectos' : 'Silenciar música y efectos'}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 backdrop-blur-sm shadow-lg transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
        >
          {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-amber-300" />}
        </button>
      </div>

      {/* STAGE 1: SPLASH */}
      {stage === 'SPLASH' && (
        <main
          onClick={handleSplashAdvance}
          className="relative flex-1 w-full min-h-screen flex flex-col items-center justify-center bg-black cursor-pointer p-4"
        >
          <div className="relative w-full max-w-4xl flex flex-col items-center">
            <ResilientImage
              src={MEDIA_URLS.splash}
              alt="Misión Navidad Splash"
              fallbackTitle="MISIÓN NAVIDAD - CARGANDO..."
              className="w-full max-h-[80vh] object-contain rounded-lg shadow-[0_0_50px_rgba(245,158,11,0.25)]"
            />
            <p className="mt-6 font-pixel text-[11px] sm:text-xs text-amber-300 tracking-widest animate-pulse text-center">
              PULSA PARA COMENZAR LA MISIÓN
            </p>
          </div>
        </main>
      )}

      {/* STAGE 2 & 3: TWO IMAGES + RETRO DIALOG BOX */}
      {(stage === 'DIALOG_1' || stage === 'DIALOG_2') && (
        <main className="relative flex-1 w-full min-h-screen flex flex-col justify-between bg-[#060913]">
          {/* Dual image split stage */}
          <div className="flex-1 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 items-stretch gap-3 sm:gap-4 p-3 sm:p-6 pb-44 sm:pb-48">
            {/* Left Image: fondo.png */}
            <div className="relative w-full min-h-[240px] md:min-h-[420px] rounded-lg overflow-hidden border-2 border-cyan-500/35 bg-zinc-950 shadow-[0_0_30px_rgba(6,182,212,0.15)] flex items-center justify-center">
              <ResilientImage
                src={MEDIA_URLS.leftBg}
                alt="Escenario retro de Hill Valley"
                fallbackTitle="ESCENARIO TEMPORAL"
                className="w-full h-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            </div>

            {/* Right Image: doc.png */}
            <div className="relative w-full min-h-[240px] md:min-h-[420px] rounded-lg overflow-hidden border-2 border-amber-500/40 bg-zinc-950 shadow-[0_0_30px_rgba(245,158,11,0.15)] flex items-center justify-center">
              <ResilientImage
                src={MEDIA_URLS.docRight}
                alt="Doc Brown"
                fallbackTitle="DOC BROWN"
                className="w-full h-full object-contain bg-gradient-to-b from-slate-900 to-black"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            </div>
          </div>

          {/* Retro RPG Popup Dialog Box */}
          <div className="fixed inset-x-0 bottom-0 z-30 p-3 sm:p-6 flex justify-center pointer-events-none">
            <div
              role="dialog"
              aria-live="polite"
              className="pointer-events-auto w-full max-w-4xl bg-[#0b1024]/95 border-4 border-amber-300 rounded-md p-4 sm:p-6 shadow-[0_0_0_4px_#050814,0_16px_45px_rgba(0,0,0,0.9)]"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
                <div className="flex-1">
                  <div className="font-pixel text-[11px] sm:text-xs text-amber-400 tracking-wider mb-2">
                    {stage === 'DIALOG_1' ? 'DOC BROWN' : 'MARTY MCFLY'}
                  </div>
                  <RetroTypewriter
                    key={stage}
                    text={stage === 'DIALOG_1' ? DIALOG_1_TEXT : DIALOG_2_TEXT}
                  />
                </div>

                <div className="shrink-0 flex justify-end">
                  {stage === 'DIALOG_1' ? (
                    <button
                      type="button"
                      onClick={handleAcceptMission}
                      className="animate-arcade-blink min-h-[52px] px-6 py-3 rounded bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 text-zinc-950 font-pixel text-xs sm:text-sm tracking-wide border-2 border-white hover:brightness-110 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-cyan-300 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Aceptar misión
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStartDelorean}
                      className="min-h-[52px] px-8 py-3 rounded bg-gradient-to-b from-cyan-300 via-cyan-400 to-blue-600 text-zinc-950 font-pixel text-xs sm:text-sm tracking-wider border-2 border-white shadow-[0_0_24px_rgba(34,211,238,0.65)] hover:brightness-110 active:scale-95 transition-all focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Iniciar
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* STAGE 4: DELOREAN TIME CIRCUITS PANEL */}
      {stage === 'TIME_CIRCUITS' && (
        <main className="relative flex-1 w-full min-h-screen flex items-center justify-center bg-[radial-gradient(circle_at_center,#141b2d_0%,#05070e_75%)] p-2 sm:p-6">
          <TimeCircuits
            destination={destination}
            onChangeDestination={setDestination}
            onAccelerate={handleAccelerate}
          />
        </main>
      )}

      {/* STAGE 5: ACCELERATION + LATERAL NEON + BLUE LIGHTNING */}
      {stage === 'WARP' && <WarpEffect onComplete={handleWarpComplete} />}

      {/* STAGE 6: ACCIDENTE VIDEO AUTO-PLAY (max 10s or ended) */}
      {stage === 'VIDEO' && (
        <main className="fixed inset-0 z-40 bg-black flex items-center justify-center">
          <video
            ref={videoRef}
            src={MEDIA_URLS.crashVideo}
            autoPlay
            muted={isMuted}
            playsInline
            onEnded={handleVideoEnd}
            onError={handleVideoEnd}
            className="w-full h-full object-contain"
          />
        </main>
      )}

      {/* STAGE 7: FULL-HEIGHT LEFT POSTCARD + GRADUAL MESSAGE ON RIGHT */}
      {stage === 'POSTCARD' && (
        <main className="fixed inset-0 z-40 bg-[#05070d] flex flex-col md:flex-row items-stretch overflow-y-auto md:overflow-hidden">
          {/* Left: postal.jpeg at full viewport height */}
          <div className="w-full md:w-auto md:h-full md:max-w-[60vw] shrink-0 flex items-center justify-center md:justify-start bg-black">
            <ResilientImage
              src={MEDIA_URLS.postcard}
              alt="Postal Navideña"
              fallbackTitle="¡FELIZ NAVIDAD!"
              className="max-h-[55vh] md:max-h-none md:h-full w-auto max-w-full object-contain object-left"
            />
          </div>

          {/* Right: Gradual fade-in Christmas message */}
          <div className="flex-1 flex items-center justify-center p-6 sm:p-10 md:p-14 bg-[radial-gradient(circle_at_center,#10182b_0%,#05070d_78%)]">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 2.2, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl text-center md:text-left"
            >
              <p className="font-retro text-xl sm:text-2xl lg:text-3xl font-semibold text-slate-100 leading-relaxed tracking-wide text-balance">
                «Todo pasa y todo queda, pero lo nuestro es pasar». Os deseo que podáis viajar en el tiempo por un rato y volver a vivir buenos momentos.{' '}
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1.5, delay: 1.4, ease: 'easeOut' }}
                  className="block mt-4 font-bold text-amber-300"
                >
                  José Alberto.
                </motion.span>
              </p>
            </motion.div>
          </div>

          <button
            type="button"
            onClick={handleReplay}
            className="fixed bottom-4 right-4 z-50 min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-md bg-zinc-900/80 hover:bg-zinc-800 text-zinc-100 border border-zinc-600/80 font-retro text-sm font-semibold backdrop-blur-sm shadow-lg transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Volver a jugar</span>
          </button>
        </main>
      )}
    </div>
  );
}
