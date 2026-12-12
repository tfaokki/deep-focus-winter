import { useEffect, useRef } from 'react';
import { musicAnalyser } from '../utils/musicAnalyser';
import './AudioVisualizer.css';

/**
 * CAVA-inspired real-time frequency bar visualizer driven by Web Audio AnalyserNode.
 * Bars respond strictly to live FFT audio data with smooth gravity falloff & peak caps.
 */
export default function AudioVisualizer({
  isPlaying,
  variant = 'hero', // 'hero' | 'mini' | 'pill'
  barCount
}) {
  const canvasRef = useRef(null);
  const barsRef = useRef([]);
  const peaksRef = useRef([]);

  const resolvedBars =
    barCount || (variant === 'hero' ? 32 : variant === 'mini' ? 18 : 5);
  const height = variant === 'hero' ? 68 : variant === 'mini' ? 32 : 16;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (barsRef.current.length !== resolvedBars) {
      barsRef.current = new Array(resolvedBars).fill(0);
      peaksRef.current = new Array(resolvedBars).fill(0);
    }

    let width = canvas.clientWidth || (variant === 'pill' ? 18 : 300);
    let rafId = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || (variant === 'pill' ? 18 : 300);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const drawFrame = () => {
      const styles = getComputedStyle(document.documentElement);
      const accentRgb = styles.getPropertyValue('--accent-rgb').trim() || '102, 122, 96';
      const isLight =
        document.documentElement.getAttribute('data-theme-mode') === 'light';

      const liveBins = isPlaying
        ? musicAnalyser.getFrequencyBars(resolvedBars)
        : new Float32Array(resolvedBars);

      ctx.clearRect(0, 0, width, height);

      const gap = variant === 'pill' ? 1.5 : variant === 'mini' ? 3 : 4;
      const totalGap = gap * (resolvedBars - 1);
      const barW = Math.max(2, (width - totalGap) / resolvedBars);
      const radius = Math.min(barW / 2, variant === 'pill' ? 1.5 : 3);
      const minBarH = variant === 'pill' ? 2.5 : variant === 'mini' ? 3 : 4;

      let stillSettling = false;

      for (let i = 0; i < resolvedBars; i += 1) {
        const target = isPlaying ? liveBins[i] : 0;
        const prev = barsRef.current[i] || 0;

        // CAVA-style responsive attack + smooth gravity decay
        const next =
          target > prev
            ? prev + (target - prev) * (reducedMotion ? 0.25 : 0.48)
            : Math.max(0, prev - (isPlaying ? 0.045 : 0.06));

        barsRef.current[i] = next;
        if (next > 0.004) stillSettling = true;

        // Floating peak cap gravity
        const prevPeak = peaksRef.current[i] || 0;
        const nextPeak =
          next >= prevPeak ? next : Math.max(0, prevPeak - 0.014);
        peaksRef.current[i] = nextPeak;
        if (nextPeak > 0.004) stillSettling = true;

        const barH = minBarH + next * (height - minBarH - (variant === 'hero' ? 6 : 2));
        const x = i * (barW + gap);
        const y = height - barH;

        // Subtle vertical gradient per bar using active accent RGB
        const grad = ctx.createLinearGradient(0, height, 0, y);
        grad.addColorStop(0, `rgba(${accentRgb}, ${isLight ? 0.55 : 0.45})`);
        grad.addColorStop(0.65, `rgba(${accentRgb}, 0.88)`);
        grad.addColorStop(1, `rgba(${accentRgb}, 1)`);

        ctx.fillStyle = next > 0.01 ? grad : `rgba(${accentRgb}, 0.24)`;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, [radius, radius, 1, 1]);
        ctx.fill();

        // Crisp CAVA peak cap on hero & mini variants
        if (variant !== 'pill' && nextPeak > 0.04) {
          const peakY = Math.max(
            1,
            height - (minBarH + nextPeak * (height - minBarH - (variant === 'hero' ? 6 : 2))) - 3
          );
          ctx.fillStyle = `rgba(${accentRgb}, 0.72)`;
          ctx.beginPath();
          ctx.roundRect(x, peakY, barW, 2, 1);
          ctx.fill();
        }
      }

      if (isPlaying || stillSettling) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, resolvedBars, height, variant]);

  return (
    <div
      className={`audio-visualizer audio-visualizer--${variant}`}
      aria-hidden="true"
      data-testid={`audio-visualizer-${variant}`}
    >
      <canvas
        ref={canvasRef}
        className="audio-visualizer__canvas"
        style={{ height: `${height}px` }}
      />
    </div>
  );
}
