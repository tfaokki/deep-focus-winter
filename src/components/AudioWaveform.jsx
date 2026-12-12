import { useEffect, useRef } from 'react';
import { musicAnalyser } from '../utils/musicAnalyser';
import './AudioWaveform.css';

/**
 * Fluid, organic Pixel / Samsung-inspired animated audio waveform seek bar.
 *
 * - Played portion renders as a smooth, flowing sinusoidal curve whose amplitude
 *   modulates dynamically with real Web Audio AnalyserNode energy.
 * - Settles cleanly to a gentle flat/subtle curve when paused.
 * - Uses refs for progress updates so seeking/timeupdate never resets the canvas.
 */
export default function AudioWaveform({
  currentTime,
  duration,
  isPlaying,
  disabled = false,
  onSeek,
  compact = false
}) {
  const canvasRef = useRef(null);
  const phaseRef = useRef(0);
  const smoothEnergyRef = useRef(0);
  const progressRef = useRef(0);
  const drawRef = useRef(null);

  const safeDuration = duration > 0 ? duration : 0;
  const ratio =
    safeDuration > 0 ? Math.min(1, Math.max(0, currentTime / safeDuration)) : 0;
  progressRef.current = ratio;

  const canvasHeight = compact ? 30 : 36;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = canvas.clientWidth || 260;
    let rafId = null;

    const renderOnce = () => {
      const styles = getComputedStyle(document.documentElement);
      const accentHex = styles.getPropertyValue('--accent').trim() || '#667A60';
      const accentRgb = styles.getPropertyValue('--accent-rgb').trim() || '102, 122, 96';
      const borderMedium =
        styles.getPropertyValue('--border-medium').trim() || 'rgba(235,226,210,0.22)';

      const liveEnergy = isPlaying ? musicAnalyser.getEnergy() : 0;
      const targetEnergy = isPlaying ? Math.max(0.32, liveEnergy) : 0;
      smoothEnergyRef.current +=
        (targetEnergy - smoothEnergyRef.current) * (isPlaying ? 0.18 : 0.14);

      if (isPlaying && !reducedMotion) {
        phaseRef.current += 0.095 + smoothEnergyRef.current * 0.065;
      }

      const energy = smoothEnergyRef.current;
      const midY = canvasHeight / 2;
      const padX = 7;
      const trackW = Math.max(10, width - padX * 2);
      const thumbX = padX + trackW * progressRef.current;

      ctx.clearRect(0, 0, width, canvasHeight);

      // 1. Unplayed subtle straight track
      ctx.beginPath();
      ctx.moveTo(thumbX, midY);
      ctx.lineTo(padX + trackW, midY);
      ctx.strokeStyle = borderMedium;
      ctx.lineWidth = compact ? 2.6 : 3;
      ctx.lineCap = 'round';
      ctx.stroke();

      // 2. Played fluid snake-like organic waveform
      const playedWidth = Math.max(0, thumbX - padX);
      if (playedWidth > 1) {
        const maxAmp = compact ? 7.2 : 9.2;
        const amp = reducedMotion ? 0 : energy * maxAmp;
        const waveLength = compact ? 22 : 28;
        const step = 2;

        // Soft glowing trail shadow wave behind main curve when playing
        if (amp > 0.5) {
          ctx.beginPath();
          for (let px = 0; px <= playedWidth; px += step) {
            const x = padX + px;
            const edgeFade = Math.min(1, px / 10, (playedWidth - px) / 10);
            const y =
              midY +
              Math.sin((px / waveLength) * Math.PI * 2 - phaseRef.current * 0.78 + 1.0) *
                amp *
                0.55 *
                edgeFade;
            if (px === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(${accentRgb}, 0.3)`;
          ctx.lineWidth = compact ? 2 : 2.5;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();
        }

        // Primary smooth organic Pixel/Samsung-style squiggly curve
        ctx.beginPath();
        for (let px = 0; px <= playedWidth; px += step) {
          const x = padX + px;
          const edgeFade = Math.min(1, px / 8, (playedWidth - px) / 8);
          const primaryWave = Math.sin(
            (px / waveLength) * Math.PI * 2 - phaseRef.current
          );
          const harmonicWave =
            Math.sin((px / (waveLength * 0.56)) * Math.PI * 2 - phaseRef.current * 1.42) *
            0.22;
          const y = midY + (primaryWave + harmonicWave) * amp * edgeFade;
          if (px === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineTo(thumbX, midY);
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = compact ? 2.8 : 3.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
      }

      // 3. Crisp vertical pill thumb at exact playhead
      const thumbW = compact ? 4.5 : 5;
      const thumbH = compact ? 15 : 18;
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.roundRect(thumbX - thumbW / 2, midY - thumbH / 2, thumbW, thumbH, 99);
      ctx.fill();
    };

    const tick = () => {
      renderOnce();
      if (isPlaying || smoothEnergyRef.current > 0.008) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 260;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(canvasHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderOnce();
    };

    drawRef.current = renderOnce;
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      drawRef.current = null;
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, canvasHeight, compact]);

  // Repaint smoothly when seeking while paused
  useEffect(() => {
    if (!isPlaying && drawRef.current) {
      drawRef.current();
    }
  }, [ratio, isPlaying]);

  return (
    <div
      className={`audio-waveform ${compact ? 'audio-waveform--compact' : ''} ${
        isPlaying ? 'is-playing' : ''
      }`}
      data-testid={compact ? 'floating-audio-waveform' : 'hero-audio-waveform'}
    >
      <canvas
        ref={canvasRef}
        className="audio-waveform__canvas"
        style={{ height: `${canvasHeight}px` }}
        aria-hidden="true"
      />
      <input
        type="range"
        min={0}
        max={safeDuration || 100}
        step={0.1}
        value={Math.min(currentTime, safeDuration || 100)}
        onChange={(e) => onSeek(Number(e.target.value))}
        className="audio-waveform__range"
        aria-label="Seek track position"
        disabled={disabled}
      />
    </div>
  );
}
