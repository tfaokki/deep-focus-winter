import './BackgroundLayer.css';

/**
 * Renders the user's custom uploaded wallpaper with a completely separate
 * dark overlay element so the underlying image is never permanently modified
 * and works harmoniously across both light and dark themes.
 */
export default function BackgroundLayer({
  imageUrl,
  darkness = 45,
  blur = 0,
  position = 'center center',
  mode = 'fullscreen'
}) {
  if (!imageUrl) return null;

  const safeDarkness = Math.min(80, Math.max(0, Number(darkness) || 0));
  const safeBlur = Math.min(20, Math.max(0, Number(blur) || 0));
  const overlayAlpha = (safeDarkness / 100).toFixed(2);
  const scale = safeBlur > 0 ? 1.06 : 1;

  return (
    <div
      className={`bg-layer bg-layer--${mode}`}
      aria-hidden="true"
      data-testid="custom-background-layer"
    >
      <div
        className="bg-layer__image"
        style={{
          backgroundImage: `url("${imageUrl}")`,
          backgroundPosition: position,
          filter: safeBlur > 0 ? `blur(${safeBlur}px)` : 'none',
          transform: `scale(${scale})`
        }}
      />
      <div
        className="bg-layer__overlay"
        style={{
          backgroundColor: `rgba(var(--overlay-rgb, 14, 17, 14), ${overlayAlpha})`
        }}
      />
    </div>
  );
}
