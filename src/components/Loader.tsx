import { useEffect, useRef, useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface LoaderProps {
  /** Called when loader finishes (or is skipped) */
  onComplete?: () => void;
  /** Nav ref so letters can fly to their final positions */
  navRef?: React.RefObject<HTMLElement>;
}

const AGENCY = 'SKILLHUNKS';
const SESSION_KEY = 'sh_loader_seen';
const TOTAL_MS = 2400;

// ─── Easing ──────────────────────────────────────────────────────────────────
function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Loader({ onComplete }: LoaderProps) {
  const [visible, setVisible] = useState(true);
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<'counting' | 'dissolve' | 'split' | 'done'>('counting');

  const overlayRef   = useRef<HTMLDivElement>(null);
  const counterRef   = useRef<HTMLDivElement>(null);
  const lettersRef   = useRef<(HTMLSpanElement | null)[]>([]);
  const rafRef       = useRef<number>(0);
  const startRef     = useRef<number>(0);

  useEffect(() => {
    // Skip on repeat visit
    if (sessionStorage.getItem(SESSION_KEY)) {
      setVisible(false);
      onComplete?.();
      return;
    }

    // ── Phase 1: count 0→100 over first 1.6s ─────────────────────────────────
    const countDuration = TOTAL_MS * 0.667; // 1600ms

    function tick(ts: number) {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(elapsed / countDuration, 1);
      const eased = easeInOutQuart(progress);
      setCount(Math.round(eased * 100));

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        // ── Phase 2: counter dissolves (200ms) ───────────────────────────────
        setPhase('dissolve');
        setTimeout(() => {
          // ── Phase 3: letters split to nav (600ms) ────────────────────────
          setPhase('split');
          setTimeout(() => {
            // ── Phase 4: overlay fades out ────────────────────────────────
            setPhase('done');
            if (overlayRef.current) {
              overlayRef.current.style.transition = 'opacity 0.35s cubic-bezier(0.4,0,0.2,1)';
              overlayRef.current.style.opacity = '0';
            }
            setTimeout(() => {
              setVisible(false);
              sessionStorage.setItem(SESSION_KEY, '1');
              onComplete?.();
            }, 380);
          }, 620);
        }, 200);
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [onComplete]);

  if (!visible) return null;

  const displayCount = String(count).padStart(3, '0');

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: '#080808',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Grain texture overlay — matches HelicalVoid atmosphere */}
      <svg
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.06, pointerEvents: 'none' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>

      {/* Thin horizontal rule — matches "[ SCROLL ]" aesthetic */}
      <div style={{
        position: 'absolute',
        left: '5vw', right: '5vw',
        top: '50%',
        height: '1px',
        background: '#1a1a1a',
        transform: 'translateY(-0.5px)',
      }} />

      {/* Corner labels — same typographic language as the hero */}
      <div style={{ position: 'absolute', top: 32, left: 32, color: '#3A3A3A', fontSize: 10, letterSpacing: '1px', fontFamily: 'monospace', fontWeight: 400 }}>
        [ LOADING ]
      </div>
      <div style={{ position: 'absolute', top: 32, right: 32, color: '#3A3A3A', fontSize: 10, letterSpacing: '1px', fontFamily: 'monospace', fontWeight: 400 }}>
        001 / 001
      </div>

      {/* ── Counter ─────────────────────────────────────────────────────────── */}
      <div
        ref={counterRef}
        style={{
          position: 'absolute',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          transition: phase === 'dissolve' || phase === 'split' || phase === 'done'
            ? 'opacity 0.18s ease-out, transform 0.18s ease-out, filter 0.18s ease-out'
            : 'none',
          opacity: phase === 'dissolve' || phase === 'split' || phase === 'done' ? 0 : 1,
          transform: phase === 'dissolve' || phase === 'split' || phase === 'done'
            ? 'scale(1.06)'
            : 'scale(1)',
          filter: phase === 'dissolve' || phase === 'split' || phase === 'done'
            ? 'blur(4px)'
            : 'none',
        }}
      >
        {/* The big number */}
        <span style={{
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: 'clamp(72px, 14vw, 140px)',
          fontWeight: 400,
          color: '#e5e5e5',
          letterSpacing: '-0.04em',
          lineHeight: 1,
          display: 'block',
          // Subtle blue glow on the number — nods to the #4353ff spotLight
          textShadow: count > 80
            ? `0 0 ${(count - 80) * 1.2}px rgba(67,83,255,0.35)`
            : 'none',
          transition: 'text-shadow 0.3s ease',
        }}>
          {displayCount}
        </span>

        {/* Progress bar — thin, matches the scroll indicator line */}
        <div style={{
          width: 'clamp(120px, 20vw, 240px)',
          height: 1,
          background: '#1e1e1e',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute',
            top: 0, left: 0,
            height: '100%',
            width: `${count}%`,
            background: count > 95 ? '#4353ff' : '#e5e5e5',
            transition: 'width 0.04s linear, background 0.4s ease',
          }} />
        </div>
      </div>

      {/* ── Agency name — letters start stacked, then split to nav ─────────── */}
      <div
        style={{
          position: 'absolute',
          display: 'flex',
          gap: '0.04em',
          // letters visible only in split/done phase
          opacity: phase === 'split' || phase === 'done' ? 1 : 0,
          transition: 'opacity 0.08s ease',
        }}
      >
        {AGENCY.split('').map((letter, i) => (
          <span
            key={i}
            ref={el => { lettersRef.current[i] = el; }}
            style={{
              fontFamily: '"Courier New", Courier, monospace',
              fontSize: 'clamp(28px, 5vw, 56px)',
              fontWeight: 400,
              color: '#e5e5e5',
              letterSpacing: '-0.02em',
              display: 'inline-block',
              lineHeight: 1,

              // Each letter animates out with staggered delay
              ...(phase === 'split' || phase === 'done' ? {
                animation: `letterFly 0.55s cubic-bezier(0.16,1,0.3,1) ${i * 0.032}s both`,
              } : {}),
            }}
          >
            {letter}
          </span>
        ))}
      </div>

      {/* ── Keyframes injected inline ──────────────────────────────────────── */}
      <style>{`
        @keyframes letterFly {
          0% {
            opacity: 0;
            transform: translateY(12px) scale(0.92);
            filter: blur(6px);
            color: #4353ff;
          }
          40% {
            opacity: 1;
            color: #e5e5e5;
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: translateY(0px) scale(1);
            filter: blur(0px);
            color: #e5e5e5;
          }
        }
      `}</style>
    </div>
  );
}