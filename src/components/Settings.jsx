import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  Image as ImageIcon,
  Layers,
  Palette,
  RotateCcw,
  Snowflake,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import ConfirmDialog from './ConfirmDialog';
import {
  ACCENT_PRESETS,
  BACKGROUND_MODES,
  BACKGROUND_POSITIONS,
  BASE_THEMES,
  DEFAULT_ACCENT_HEX,
  DEFAULT_THEME_ID,
  getAccentLabel,
  normalizeHex
} from '../utils/theme';
import { validateImageFile } from '../utils/mediaDb';
import './Settings.css';

export default function Settings({
  settings,
  appearance,
  backgroundUrl,
  onUpdateSettings,
  onUpdateAppearance,
  onResetAccent,
  onSaveBackground,
  onRemoveBackground,
  onRestoreDefaultBackground,
  onTestChime,
  onResetAllData
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [drafts, setDrafts] = useState({
    focusMinutes: String(settings.focusMinutes),
    shortBreakMinutes: String(settings.shortBreakMinutes),
    longBreakMinutes: String(settings.longBreakMinutes),
    dailyGoalSessions: String(settings.dailyGoalSessions)
  });

  const [hexInput, setHexInput] = useState(appearance.accentColor);
  const [hexError, setHexError] = useState(null);

  const [bgPreviewFile, setBgPreviewFile] = useState(null);
  const [bgPreviewUrl, setBgPreviewUrl] = useState(null);
  const [bgUploadError, setBgUploadError] = useState(null);
  const [savingBg, setSavingBg] = useState(false);
  const bgFileInputRef = useRef(null);

  useEffect(() => {
    setDrafts({
      focusMinutes: String(settings.focusMinutes),
      shortBreakMinutes: String(settings.shortBreakMinutes),
      longBreakMinutes: String(settings.longBreakMinutes),
      dailyGoalSessions: String(settings.dailyGoalSessions)
    });
  }, [
    settings.focusMinutes,
    settings.shortBreakMinutes,
    settings.longBreakMinutes,
    settings.dailyGoalSessions
  ]);

  useEffect(() => {
    setHexInput(appearance.accentColor);
    setHexError(null);
  }, [appearance.accentColor]);

  useEffect(() => {
    return () => {
      if (bgPreviewUrl) {
        URL.revokeObjectURL(bgPreviewUrl);
      }
    };
  }, [bgPreviewUrl]);

  const handleNumberInput = (key, rawValue, min, max) => {
    setDrafts((prev) => ({ ...prev, [key]: rawValue }));
    if (rawValue === '') return;
    const num = parseInt(rawValue, 10);
    if (!Number.isNaN(num) && num >= min && num <= max) {
      onUpdateSettings({ [key]: num });
    }
  };

  const handleNumberBlur = (key, min, max) => {
    const num = parseInt(drafts[key], 10);
    const clamped = Number.isNaN(num)
      ? settings[key]
      : Math.min(max, Math.max(min, num));
    onUpdateSettings({ [key]: clamped });
    setDrafts((prev) => ({ ...prev, [key]: String(clamped) }));
  };

  const handleHexChange = (value) => {
    setHexInput(value);
    const normalized = normalizeHex(value);
    if (normalized) {
      setHexError(null);
      onUpdateAppearance({ accentColor: normalized });
    } else if (value.trim().length >= 4) {
      setHexError('Enter a valid 6-digit HEX code (e.g. #667A60).');
    } else {
      setHexError(null);
    }
  };

  const handleHexBlur = () => {
    const normalized = normalizeHex(hexInput);
    if (normalized) {
      setHexInput(normalized);
      setHexError(null);
    } else {
      setHexInput(appearance.accentColor);
      setHexError(null);
    }
  };

  const handleBgFileSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validateImageFile(file, { maxSizeMB: 10 });
    if (!check.valid) {
      setBgUploadError(check.error);
      return;
    }

    setBgUploadError(null);
    if (bgPreviewUrl) {
      URL.revokeObjectURL(bgPreviewUrl);
    }
    setBgPreviewFile(file);
    setBgPreviewUrl(URL.createObjectURL(file));
  };

  const handleApplyBackground = async () => {
    if (!bgPreviewFile) return;
    setSavingBg(true);
    setBgUploadError(null);
    try {
      await onSaveBackground(bgPreviewFile);
      if (bgPreviewUrl) URL.revokeObjectURL(bgPreviewUrl);
      setBgPreviewFile(null);
      setBgPreviewUrl(null);
    } catch {
      setBgUploadError('Failed to save background image to local IndexedDB.');
    } finally {
      setSavingBg(false);
    }
  };

  const handleDiscardBgPreview = () => {
    if (bgPreviewUrl) URL.revokeObjectURL(bgPreviewUrl);
    setBgPreviewFile(null);
    setBgPreviewUrl(null);
    setBgUploadError(null);
  };

  const handleConfirmReset = () => {
    setConfirmOpen(false);
    onResetAllData();
  };

  const previewSource = bgPreviewUrl || backgroundUrl;

  return (
    <div className="settings-page page-enter">
      <header className="settings-page__header">
        <span className="section-kicker">PREFERENCES &amp; PERSONALIZATION</span>
        <h1 className="settings-page__title font-display">Settings</h1>
        <p className="settings-page__subtitle">
          Customize For Focus Notes with themes, accent colors, custom wallpapers, and Pomodoro durations.
        </p>
      </header>

      <div className="settings-page__sections">
        {/* APPEARANCE & PERSONALIZATION */}
        <section className="settings-card card-surface" aria-label="Appearance and personalization">
          {/* Base Surface Themes */}
          <div className="settings-card__header-row">
            <div className="settings-card__header">
              <div className="settings-card__kicker-row">
                <Layers size={13} className="settings-card__accent-icon" />
                <span className="section-kicker">APPLICATION THEME</span>
              </div>
              <h2 className="settings-card__title font-display">Surface Theme</h2>
              <p className="settings-card__desc">
                Switch effortlessly between dark and light winter palettes. Compatible with all accent colors and custom wallpapers.
              </p>
            </div>

            {appearance.themeId !== DEFAULT_THEME_ID && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onUpdateAppearance({ themeId: DEFAULT_THEME_ID })}
              >
                <RotateCcw size={13} />
                <span>Default Theme</span>
              </button>
            )}
          </div>

          <div className="theme-grid" role="group" aria-label="Surface theme presets">
            {BASE_THEMES.map((theme) => {
              const isSelected = appearance.themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  className={`theme-card ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onUpdateAppearance({ themeId: theme.id })}
                  aria-pressed={isSelected}
                >
                  <div className="theme-card__swatches" aria-hidden="true">
                    {theme.swatch.map((hex, i) => (
                      <span
                        key={i}
                        className="theme-card__dot"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div className="theme-card__info">
                    <span className="theme-card__name">{theme.name}</span>
                    <span className="theme-card__mode font-mono">
                      {theme.mode === 'light' ? 'Light' : 'Dark'}
                    </span>
                  </div>
                  {isSelected && (
                    <span className="theme-card__check">
                      <Check size={12} strokeWidth={2.5} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="settings-divider" />

          {/* Accent Color Studio */}
          <div className="settings-card__header-row">
            <div className="settings-card__header">
              <div className="settings-card__kicker-row">
                <Palette size={13} className="settings-card__accent-icon" />
                <span className="section-kicker">ACCENT COLOR</span>
              </div>
              <h2 className="settings-card__title font-display">Accent Palette</h2>
              <p className="settings-card__desc">
                Updates buttons, active navigation, progress bars, timer arc, music player, and activity heatmap instantly.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-secondary settings-reset-accent-btn"
              onClick={onResetAccent}
              disabled={appearance.accentColor.toUpperCase() === DEFAULT_ACCENT_HEX}
            >
              <RotateCcw size={13} />
              <span>Reset Accent</span>
            </button>
          </div>

          <div className="accent-presets" role="group" aria-label="Preset accent colors">
            {ACCENT_PRESETS.map((preset) => {
              const isSelected =
                appearance.accentColor.toUpperCase() === preset.hex.toUpperCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={`accent-preset ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onUpdateAppearance({ accentColor: preset.hex })}
                  aria-pressed={isSelected}
                >
                  <span
                    className="accent-preset__swatch"
                    style={{ backgroundColor: preset.hex }}
                  >
                    {isSelected && <Check size={11} strokeWidth={2.5} />}
                  </span>
                  <span className="accent-preset__name">{preset.name}</span>
                </button>
              );
            })}
          </div>

          <div className="accent-custom-row">
            <div className="accent-custom__inputs">
              <label htmlFor="accent-color-picker" className="settings-field__label">
                Custom color
              </label>
              <div className="accent-custom__controls">
                <input
                  id="accent-color-picker"
                  type="color"
                  value={appearance.accentColor}
                  onChange={(e) =>
                    onUpdateAppearance({ accentColor: e.target.value.toUpperCase() })
                  }
                  className="accent-picker-native"
                  aria-label="Pick custom accent color"
                />
                <input
                  id="accent-hex-input"
                  type="text"
                  value={hexInput}
                  onChange={(e) => handleHexChange(e.target.value)}
                  onBlur={handleHexBlur}
                  maxLength={7}
                  placeholder="#667A60"
                  className="input-field font-mono accent-hex-field"
                  aria-label="Custom HEX color code"
                />
              </div>
              {hexError && <span className="settings-error">{hexError}</span>}
            </div>

            <div className="accent-live-preview" aria-label="Accent live preview">
              <div className="accent-live-preview__top">
                <span className="section-kicker">LIVE PREVIEW</span>
                <span className="font-mono accent-live-preview__tag">
                  {getAccentLabel(appearance.accentColor)}
                </span>
              </div>
              <div className="accent-live-preview__sample">
                <span className="accent-live-preview__btn">Primary Action</span>
                <div className="accent-live-preview__bar-track">
                  <div className="accent-live-preview__bar-fill" />
                </div>
              </div>
            </div>
          </div>

          <div className="settings-divider" />

          {/* Interface Transparency & Glass Blur */}
          <div className="settings-card__header-row">
            <div className="settings-card__header">
              <div className="settings-card__kicker-row">
                <Layers size={13} className="settings-card__accent-icon" />
                <span className="section-kicker">GLASS SURFACE</span>
              </div>
              <h2 className="settings-card__title font-display">
                Interface Transparency &amp; Blur
              </h2>
              <p className="settings-card__desc">
                Adjust card, panel, and sidebar translucency so your custom wallpaper shines softly behind fully readable text and controls.
              </p>
            </div>

            {(appearance.uiTransparency !== 12 || appearance.uiBlur !== 10) && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  onUpdateAppearance({ uiTransparency: 12, uiBlur: 10 })
                }
              >
                <RotateCcw size={13} />
                <span>Reset Surface</span>
              </button>
            )}
          </div>

          <div className="bg-controls-grid">
            <div className="bg-slider-field">
              <div className="bg-slider-field__top">
                <label htmlFor="ui-transparency-slider" className="settings-field__label">
                  Interface transparency
                </label>
                <span className="font-mono bg-slider-field__val">
                  {appearance.uiTransparency}%
                </span>
              </div>
              <input
                id="ui-transparency-slider"
                type="range"
                min={0}
                max={70}
                step={1}
                value={appearance.uiTransparency}
                onChange={(e) =>
                  onUpdateAppearance({ uiTransparency: Number(e.target.value) })
                }
                className="settings-range"
              />
              <span className="bg-slider-field__hint">
                Controls panel and sidebar see-through level (0% solid – 70% glass). Text and icons stay fully opaque.
              </span>
            </div>

            <div className="bg-slider-field">
              <div className="bg-slider-field__top">
                <label htmlFor="ui-blur-slider" className="settings-field__label">
                  Interface backdrop blur
                </label>
                <span className="font-mono bg-slider-field__val">
                  {appearance.uiBlur}px
                </span>
              </div>
              <input
                id="ui-blur-slider"
                type="range"
                min={0}
                max={24}
                step={1}
                value={appearance.uiBlur}
                onChange={(e) =>
                  onUpdateAppearance({ uiBlur: Number(e.target.value) })
                }
                className="settings-range"
              />
              <span className="bg-slider-field__hint">
                Frosted glass blur behind cards, navigation, and floating player (0px – 24px).
              </span>
            </div>
          </div>

          <div className="settings-divider" />

          {/* Custom Background Upload (Preserved & Compatible with all themes) */}
          <div className="settings-card__header-row">
            <div className="settings-card__header">
              <div className="settings-card__kicker-row">
                <ImageIcon size={13} className="settings-card__accent-icon" />
                <span className="section-kicker">WORKSPACE WALLPAPER (INDEXEDDB)</span>
              </div>
              <h2 className="settings-card__title font-display">Custom Background</h2>
              <p className="settings-card__desc">
                Upload a JPG, PNG, or WEBP wallpaper. Works with every light and dark theme with an adjustable darkness overlay.
              </p>
            </div>

            <div className="bg-upload-actions">
              <input
                ref={bgFileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={handleBgFileSelect}
                aria-label="Upload custom background image"
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => bgFileInputRef.current?.click()}
              >
                <Upload size={14} />
                <span>{backgroundUrl ? 'Change Image' : 'Upload Background'}</span>
              </button>

              {backgroundUrl && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={onRemoveBackground}
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              )}

              {(backgroundUrl ||
                appearance.backgroundDarkness !== 45 ||
                appearance.backgroundBlur !== 0 ||
                appearance.backgroundPosition !== 'center center' ||
                appearance.backgroundMode !== 'fullscreen') && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={onRestoreDefaultBackground}
                >
                  <RotateCcw size={13} />
                  <span>Restore Default</span>
                </button>
              )}
            </div>
          </div>

          {bgUploadError && (
            <p className="settings-error" role="alert">
              {bgUploadError}
            </p>
          )}

          {previewSource ? (
            <div className="bg-preview-card">
              <div className="bg-preview-stage">
                <div
                  className="bg-preview-stage__img"
                  style={{
                    backgroundImage: `url("${previewSource}")`,
                    backgroundPosition: appearance.backgroundPosition,
                    filter:
                      appearance.backgroundBlur > 0
                        ? `blur(${appearance.backgroundBlur}px)`
                        : 'none',
                    transform: appearance.backgroundBlur > 0 ? 'scale(1.06)' : 'none'
                  }}
                />
                <div
                  className="bg-preview-stage__overlay"
                  style={{
                    backgroundColor: `rgba(var(--overlay-rgb, 14, 17, 14), ${(
                      appearance.backgroundDarkness / 100
                    ).toFixed(2)})`
                  }}
                />
                <div className="bg-preview-stage__caption">
                  <span className="font-display bg-preview-stage__sample-title">
                    For Focus Notes
                  </span>
                  <span className="font-mono bg-preview-stage__sample-meta">
                    Darkness {appearance.backgroundDarkness}% · Blur {appearance.backgroundBlur}px
                  </span>
                </div>
              </div>

              {bgPreviewFile && (
                <div className="bg-preview-bar">
                  <span className="bg-preview-bar__info font-mono">
                    Previewing: {bgPreviewFile.name}
                  </span>
                  <div className="bg-preview-bar__btns">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleDiscardBgPreview}
                    >
                      <X size={14} />
                      <span>Discard</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleApplyBackground}
                      disabled={savingBg}
                    >
                      <Check size={14} />
                      <span>{savingBg ? 'Applying...' : 'Apply Background'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-empty-drop">
              <span>No custom wallpaper uploaded · using active surface theme background.</span>
            </div>
          )}

          <div className="bg-controls-grid">
            <div className="bg-slider-field">
              <div className="bg-slider-field__top">
                <label htmlFor="bg-darkness-slider" className="settings-field__label">
                  Background darkness overlay
                </label>
                <span className="font-mono bg-slider-field__val">
                  {appearance.backgroundDarkness}%
                </span>
              </div>
              <input
                id="bg-darkness-slider"
                type="range"
                min={0}
                max={80}
                step={1}
                value={appearance.backgroundDarkness}
                onChange={(e) =>
                  onUpdateAppearance({ backgroundDarkness: Number(e.target.value) })
                }
                className="settings-range"
              />
              <span className="bg-slider-field__hint">
                Separate overlay layer (0% – 80%, default 45%) to preserve text contrast.
              </span>
            </div>

            <div className="bg-slider-field">
              <div className="bg-slider-field__top">
                <label htmlFor="bg-blur-slider" className="settings-field__label">
                  Background blur
                </label>
                <span className="font-mono bg-slider-field__val">
                  {appearance.backgroundBlur}px
                </span>
              </div>
              <input
                id="bg-blur-slider"
                type="range"
                min={0}
                max={20}
                step={1}
                value={appearance.backgroundBlur}
                onChange={(e) =>
                  onUpdateAppearance({ backgroundBlur: Number(e.target.value) })
                }
                className="settings-range"
              />
              <span className="bg-slider-field__hint">
                Softens busy wallpaper details (0px – 20px).
              </span>
            </div>
          </div>

          <div className="bg-options-row">
            <div className="settings-field">
              <span className="settings-field__label">Background positioning</span>
              <div className="segmented-row" role="group" aria-label="Background position">
                {BACKGROUND_POSITIONS.map((pos) => (
                  <button
                    key={pos.id}
                    type="button"
                    className={`segmented-btn ${
                      appearance.backgroundPosition === pos.id ? 'is-active' : ''
                    }`}
                    onClick={() =>
                      onUpdateAppearance({ backgroundPosition: pos.id })
                    }
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="settings-field">
              <span className="settings-field__label">Display mode</span>
              <div className="bg-mode-grid" role="group" aria-label="Background display mode">
                {BACKGROUND_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`bg-mode-card ${
                      appearance.backgroundMode === m.id ? 'is-active' : ''
                    }`}
                    onClick={() => onUpdateAppearance({ backgroundMode: m.id })}
                  >
                    <span className="bg-mode-card__title">{m.label}</span>
                    <span className="bg-mode-card__desc">{m.description}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* TIMER & DAILY GOAL */}
        <section className="settings-card card-surface">
          <div className="settings-card__header">
            <h2 className="settings-card__title font-display">Timer &amp; Daily Goal</h2>
            <p className="settings-card__desc">
              Adjust Pomodoro intervals. Idle timers update immediately with your new durations.
            </p>
          </div>

          <div className="settings-grid">
            <div className="settings-field">
              <label htmlFor="setting-focus-min" className="settings-field__label">
                Focus duration
              </label>
              <div className="settings-field__input-wrap">
                <input
                  id="setting-focus-min"
                  type="number"
                  min={1}
                  max={120}
                  className="input-field font-mono"
                  value={drafts.focusMinutes}
                  onChange={(e) =>
                    handleNumberInput('focusMinutes', e.target.value, 1, 120)
                  }
                  onBlur={() => handleNumberBlur('focusMinutes', 1, 120)}
                />
                <span className="settings-field__unit font-mono">min</span>
              </div>
            </div>

            <div className="settings-field">
              <label htmlFor="setting-short-min" className="settings-field__label">
                Short break duration
              </label>
              <div className="settings-field__input-wrap">
                <input
                  id="setting-short-min"
                  type="number"
                  min={1}
                  max={60}
                  className="input-field font-mono"
                  value={drafts.shortBreakMinutes}
                  onChange={(e) =>
                    handleNumberInput('shortBreakMinutes', e.target.value, 1, 60)
                  }
                  onBlur={() => handleNumberBlur('shortBreakMinutes', 1, 60)}
                />
                <span className="settings-field__unit font-mono">min</span>
              </div>
            </div>

            <div className="settings-field">
              <label htmlFor="setting-long-min" className="settings-field__label">
                Long break duration
              </label>
              <div className="settings-field__input-wrap">
                <input
                  id="setting-long-min"
                  type="number"
                  min={1}
                  max={90}
                  className="input-field font-mono"
                  value={drafts.longBreakMinutes}
                  onChange={(e) =>
                    handleNumberInput('longBreakMinutes', e.target.value, 1, 90)
                  }
                  onBlur={() => handleNumberBlur('longBreakMinutes', 1, 90)}
                />
                <span className="settings-field__unit font-mono">min</span>
              </div>
            </div>

            <div className="settings-field">
              <label htmlFor="setting-daily-goal" className="settings-field__label">
                Daily focus goal
              </label>
              <div className="settings-field__input-wrap">
                <input
                  id="setting-daily-goal"
                  type="number"
                  min={1}
                  max={24}
                  className="input-field font-mono"
                  value={drafts.dailyGoalSessions}
                  onChange={(e) =>
                    handleNumberInput('dailyGoalSessions', e.target.value, 1, 24)
                  }
                  onBlur={() => handleNumberBlur('dailyGoalSessions', 1, 24)}
                />
                <span className="settings-field__unit font-mono">sessions</span>
              </div>
            </div>
          </div>
        </section>

        {/* ATMOSPHERE & SESSION BEHAVIOR */}
        <section className="settings-card card-surface">
          <div className="settings-card__header">
            <h2 className="settings-card__title font-display">
              Winter Atmosphere &amp; Session Behavior
            </h2>
            <p className="settings-card__desc">
              Control seasonal snowfall animations, subtle chime alerts, and session pacing.
            </p>
          </div>

          <div className="settings-toggles">
            <div className="settings-toggle-row">
              <div className="settings-toggle-row__info">
                <div className="settings-toggle-row__title">
                  <Snowflake size={14} className="settings-toggle-row__icon" />
                  <span>New Year &amp; winter snowfall animations</span>
                </div>
                <p className="settings-toggle-row__desc">
                  Enable subtle falling snow, warm seasonal window lights, and ambient winter glow.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.enableSnowfall}
                aria-label="Toggle snowfall and decorative effects"
                className={`toggle-switch ${settings.enableSnowfall ? 'is-on' : ''}`}
                onClick={() =>
                  onUpdateSettings({ enableSnowfall: !settings.enableSnowfall })
                }
              >
                <span className="toggle-switch__thumb" />
              </button>
            </div>

            <div className="settings-toggle-row">
              <div className="settings-toggle-row__info">
                <div className="settings-toggle-row__title">
                  <Bell size={14} className="settings-toggle-row__icon" />
                  <span>Notification chime sound</span>
                </div>
                <p className="settings-toggle-row__desc">
                  Play a soft acoustic chime when a focus or break session completes.
                </p>
              </div>

              <div className="settings-toggle-row__controls">
                <button
                  type="button"
                  className="btn btn-secondary settings-test-btn"
                  onClick={onTestChime}
                >
                  Test chime
                </button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.enableNotificationSound}
                  aria-label="Toggle notification sounds"
                  className={`toggle-switch ${
                    settings.enableNotificationSound ? 'is-on' : ''
                  }`}
                  onClick={() =>
                    onUpdateSettings({
                      enableNotificationSound: !settings.enableNotificationSound
                    })
                  }
                >
                  <span className="toggle-switch__thumb" />
                </button>
              </div>
            </div>

            <div className="settings-toggle-row">
              <div className="settings-toggle-row__info">
                <div className="settings-toggle-row__title">
                  <RotateCcw size={14} className="settings-toggle-row__icon" />
                  <span>Automatically start next session</span>
                </div>
                <p className="settings-toggle-row__desc">
                  Begin the next break or focus block automatically when the countdown finishes.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoStartNext}
                aria-label="Toggle automatic next session"
                className={`toggle-switch ${settings.autoStartNext ? 'is-on' : ''}`}
                onClick={() =>
                  onUpdateSettings({ autoStartNext: !settings.autoStartNext })
                }
              >
                <span className="toggle-switch__thumb" />
              </button>
            </div>
          </div>
        </section>

        {/* LOCAL DATA */}
        <section className="settings-card card-surface settings-card--danger">
          <div className="settings-card__header">
            <h2 className="settings-card__title font-display">Local Data</h2>
            <p className="settings-card__desc">
              Settings, tasks, notes, playlists, and activity records are saved in localStorage. Uploaded backgrounds, avatars, and local music files are stored in IndexedDB.
            </p>
          </div>

          <div className="settings-danger-row">
            <div>
              <div className="settings-danger-row__title">Reset all application data</div>
              <p className="settings-danger-row__desc">
                Permanently deletes tasks, focus sessions, notes, uploaded music, profile, images, and restores defaults.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmOpen(true)}
            >
              <Trash2 size={14} />
              <span>Reset All Data</span>
            </button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Reset all application data?"
        message="This will permanently clear all your tasks, completed focus sessions, activity history, notebook notes, playlists, uploaded audio and images, profile details, and custom themes from this browser. This action cannot be undone."
        confirmLabel="Yes, Reset Everything"
        cancelLabel="Keep My Data"
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
