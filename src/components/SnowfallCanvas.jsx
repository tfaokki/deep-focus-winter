import { useEffect, useRef } from 'react';
import './SnowfallCanvas.css';

export default function SnowfallCanvas({ enabled }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animationId = null;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const flakeCount = Math.min(54, Math.max(26, Math.floor(width / 30)));
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.0 + Math.random() * 1.7,
      speedY: 0.24 + Math.random() * 0.44,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.004 + Math.random() * 0.008,
      driftAmp: 0.25 + Math.random() * 0.48,
      opacity: 0.16 + Math.random() * 0.28
    }));

    const render = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        const isLightTheme =
          document.documentElement.getAttribute('data-theme-mode') === 'light';
        const hasBg = Boolean(
          document.querySelector('[data-testid="custom-background-layer"]')
        );
        const rgb = isLightTheme && !hasBg ? '120, 140, 165' : '240, 234, 224';

        for (let i = 0; i < flakes.length; i += 1) {
          const f = flakes[i];
          f.y += f.speedY;
          f.driftPhase += f.driftSpeed;
          f.x += Math.sin(f.driftPhase) * f.driftAmp;

          if (f.y > height + 6) {
            f.y = -6;
            f.x = Math.random() * width;
          }
          if (f.x > width + 6) f.x = -6;
          if (f.x < -6) f.x = width + 6;

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${f.opacity})`;
          ctx.fill();
        }
      }
      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      if (animationId) {
        window.cancelAnimationFrame(animationId);
      }
      ctx.clearRect(0, 0, width, height);
    };
  }, [enabled]);

  if (!enabled) return null;

  return <canvas ref={canvasRef} className="snowfall-canvas" aria-hidden="true" />;
}
