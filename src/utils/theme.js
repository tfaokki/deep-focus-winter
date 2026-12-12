export const BASE_THEMES = [
  {
    id: 'winter-pine',
    name: 'Winter Pine',
    mode: 'dark',
    swatch: ['#171A17', '#252A23', '#667A60'],
    vars: {
      '--bg-main': '#171A17',
      '--bg-secondary': '#1F241E',
      '--bg-card': '#252B24',
      '--bg-card-elevated': '#2D342C',
      '--bg-input': '#1B201A',
      '--bg-sidebar': '#1D221C',
      '--bg-card-wallpaper': 'rgba(33, 38, 32, 0.86)',
      '--bg-secondary-wallpaper': 'rgba(25, 29, 24, 0.84)',
      '--bg-sidebar-wallpaper': 'rgba(26, 30, 25, 0.91)',
      '--bg-centered-shell': 'rgba(23, 26, 23, 0.84)',
      '--text-primary': '#ECE7DC',
      '--text-secondary': '#ABA89B',
      '--text-muted': '#7D8075',
      '--color-cream': '#F1ECE1',
      '--color-beige': '#CFC3AF',
      '--color-gold': '#C2A673',
      '--border-subtle': 'rgba(235, 226, 210, 0.12)',
      '--border-medium': 'rgba(235, 226, 210, 0.22)',
      '--surface-cream-soft': 'rgba(235, 226, 210, 0.06)',
      '--heatmap-0': 'rgba(235, 226, 210, 0.06)',
      '--overlay-rgb': '14, 17, 14',
      '--shadow-subtle': '0 2px 10px rgba(0, 0, 0, 0.18)',
      '--shadow-card': '0 10px 28px rgba(0, 0, 0, 0.26)',
      '--shadow-modal': '0 24px 56px rgba(0, 0, 0, 0.5)'
    }
  },
  {
    id: 'midnight-black',
    name: 'Midnight Black',
    mode: 'dark',
    swatch: ['#0B0C0E', '#16181C', '#8A96A8'],
    vars: {
      '--bg-main': '#0B0C0E',
      '--bg-secondary': '#121417',
      '--bg-card': '#171A1F',
      '--bg-card-elevated': '#1F2329',
      '--bg-input': '#0F1114',
      '--bg-sidebar': '#101215',
      '--bg-card-wallpaper': 'rgba(20, 22, 26, 0.86)',
      '--bg-secondary-wallpaper': 'rgba(14, 16, 19, 0.85)',
      '--bg-sidebar-wallpaper': 'rgba(14, 16, 19, 0.92)',
      '--bg-centered-shell': 'rgba(11, 12, 14, 0.86)',
      '--text-primary': '#F0F2F5',
      '--text-secondary': '#A3AAB4',
      '--text-muted': '#717882',
      '--color-cream': '#F6F7F9',
      '--color-beige': '#C4CBD4',
      '--color-gold': '#C6AC7B',
      '--border-subtle': 'rgba(255, 255, 255, 0.09)',
      '--border-medium': 'rgba(255, 255, 255, 0.17)',
      '--surface-cream-soft': 'rgba(255, 255, 255, 0.055)',
      '--heatmap-0': 'rgba(255, 255, 255, 0.05)',
      '--overlay-rgb': '8, 9, 11',
      '--shadow-subtle': '0 2px 10px rgba(0, 0, 0, 0.28)',
      '--shadow-card': '0 10px 30px rgba(0, 0, 0, 0.36)',
      '--shadow-modal': '0 24px 60px rgba(0, 0, 0, 0.62)'
    }
  },
  {
    id: 'pure-white',
    name: 'Pure White',
    mode: 'light',
    swatch: ['#FFFFFF', '#F4F5F7', '#1F2328'],
    vars: {
      '--bg-main': '#F6F7F9',
      '--bg-secondary': '#EEF0F4',
      '--bg-card': '#FFFFFF',
      '--bg-card-elevated': '#F9FAFB',
      '--bg-input': '#F5F6F8',
      '--bg-sidebar': '#FFFFFF',
      '--bg-card-wallpaper': 'rgba(255, 255, 255, 0.89)',
      '--bg-secondary-wallpaper': 'rgba(244, 246, 249, 0.86)',
      '--bg-sidebar-wallpaper': 'rgba(255, 255, 255, 0.93)',
      '--bg-centered-shell': 'rgba(248, 249, 251, 0.9)',
      '--text-primary': '#1B1F24',
      '--text-secondary': '#535C66',
      '--text-muted': '#7B848E',
      '--color-cream': '#14171A',
      '--color-beige': '#3E4650',
      '--color-gold': '#9A7840',
      '--border-subtle': 'rgba(20, 23, 26, 0.1)',
      '--border-medium': 'rgba(20, 23, 26, 0.18)',
      '--surface-cream-soft': 'rgba(20, 23, 26, 0.045)',
      '--heatmap-0': 'rgba(20, 23, 26, 0.06)',
      '--overlay-rgb': '18, 22, 26',
      '--shadow-subtle': '0 2px 10px rgba(15, 23, 32, 0.05)',
      '--shadow-card': '0 10px 28px rgba(15, 23, 32, 0.09)',
      '--shadow-modal': '0 22px 54px rgba(15, 23, 32, 0.18)'
    }
  },
  {
    id: 'graphite',
    name: 'Graphite',
    mode: 'dark',
    swatch: ['#1E2023', '#2A2D32', '#9DA3AE'],
    vars: {
      '--bg-main': '#1D1F22',
      '--bg-secondary': '#24272B',
      '--bg-card': '#2A2E33',
      '--bg-card-elevated': '#32373D',
      '--bg-input': '#202327',
      '--bg-sidebar': '#222529',
      '--bg-card-wallpaper': 'rgba(39, 43, 48, 0.87)',
      '--bg-secondary-wallpaper': 'rgba(32, 35, 39, 0.85)',
      '--bg-sidebar-wallpaper': 'rgba(31, 34, 38, 0.92)',
      '--bg-centered-shell': 'rgba(29, 31, 34, 0.86)',
      '--text-primary': '#ECEDF0',
      '--text-secondary': '#A7ADB6',
      '--text-muted': '#7C828C',
      '--color-cream': '#F4F5F7',
      '--color-beige': '#C7CCD3',
      '--color-gold': '#C4A874',
      '--border-subtle': 'rgba(236, 237, 240, 0.11)',
      '--border-medium': 'rgba(236, 237, 240, 0.2)',
      '--surface-cream-soft': 'rgba(236, 237, 240, 0.06)',
      '--heatmap-0': 'rgba(236, 237, 240, 0.06)',
      '--overlay-rgb': '18, 20, 22',
      '--shadow-subtle': '0 2px 10px rgba(0, 0, 0, 0.2)',
      '--shadow-card': '0 10px 28px rgba(0, 0, 0, 0.28)',
      '--shadow-modal': '0 24px 56px rgba(0, 0, 0, 0.52)'
    }
  },
  {
    id: 'silver',
    name: 'Silver',
    mode: 'light',
    swatch: ['#E3E7EC', '#F2F4F7', '#3D4652'],
    vars: {
      '--bg-main': '#E4E8EE',
      '--bg-secondary': '#DBE0E8',
      '--bg-card': '#F2F4F8',
      '--bg-card-elevated': '#FAFBFD',
      '--bg-input': '#E8ECF1',
      '--bg-sidebar': '#ECEFF4',
      '--bg-card-wallpaper': 'rgba(241, 244, 248, 0.89)',
      '--bg-secondary-wallpaper': 'rgba(227, 232, 239, 0.86)',
      '--bg-sidebar-wallpaper': 'rgba(236, 239, 244, 0.93)',
      '--bg-centered-shell': 'rgba(229, 233, 240, 0.9)',
      '--text-primary': '#1E242B',
      '--text-secondary': '#4C5663',
      '--text-muted': '#6F7A88',
      '--color-cream': '#151A20',
      '--color-beige': '#3C4652',
      '--color-gold': '#92723B',
      '--border-subtle': 'rgba(21, 26, 32, 0.11)',
      '--border-medium': 'rgba(21, 26, 32, 0.2)',
      '--surface-cream-soft': 'rgba(21, 26, 32, 0.05)',
      '--heatmap-0': 'rgba(21, 26, 32, 0.07)',
      '--overlay-rgb': '22, 26, 32',
      '--shadow-subtle': '0 2px 10px rgba(21, 26, 32, 0.06)',
      '--shadow-card': '0 10px 28px rgba(21, 26, 32, 0.1)',
      '--shadow-modal': '0 22px 54px rgba(21, 26, 32, 0.2)'
    }
  },
  {
    id: 'midnight-blue',
    name: 'Midnight Blue',
    mode: 'dark',
    swatch: ['#0F1724', '#1B283D', '#6A8BB0'],
    vars: {
      '--bg-main': '#0E1622',
      '--bg-secondary': '#141F30',
      '--bg-card': '#1A273B',
      '--bg-card-elevated': '#21314A',
      '--bg-input': '#111B2B',
      '--bg-sidebar': '#121C2C',
      '--bg-card-wallpaper': 'rgba(23, 35, 53, 0.87)',
      '--bg-secondary-wallpaper': 'rgba(18, 28, 43, 0.85)',
      '--bg-sidebar-wallpaper': 'rgba(17, 27, 42, 0.92)',
      '--bg-centered-shell': 'rgba(14, 22, 34, 0.86)',
      '--text-primary': '#E8EFF8',
      '--text-secondary': '#9CB0C9',
      '--text-muted': '#6F849E',
      '--color-cream': '#F1F6FC',
      '--color-beige': '#C2D1E3',
      '--color-gold': '#CBB07E',
      '--border-subtle': 'rgba(214, 230, 250, 0.12)',
      '--border-medium': 'rgba(214, 230, 250, 0.22)',
      '--surface-cream-soft': 'rgba(214, 230, 250, 0.06)',
      '--heatmap-0': 'rgba(214, 230, 250, 0.06)',
      '--overlay-rgb': '10, 16, 26',
      '--shadow-subtle': '0 2px 10px rgba(4, 9, 18, 0.26)',
      '--shadow-card': '0 10px 28px rgba(4, 9, 18, 0.34)',
      '--shadow-modal': '0 24px 58px rgba(4, 9, 18, 0.58)'
    }
  },
  {
    id: 'burgundy',
    name: 'Burgundy',
    mode: 'dark',
    swatch: ['#1E1215', '#311E23', '#A66168'],
    vars: {
      '--bg-main': '#1D1215',
      '--bg-secondary': '#26181C',
      '--bg-card': '#2F1E23',
      '--bg-card-elevated': '#3A252B',
      '--bg-input': '#211518',
      '--bg-sidebar': '#23161A',
      '--bg-card-wallpaper': 'rgba(45, 28, 33, 0.87)',
      '--bg-secondary-wallpaper': 'rgba(35, 22, 26, 0.85)',
      '--bg-sidebar-wallpaper': 'rgba(34, 21, 25, 0.92)',
      '--bg-centered-shell': 'rgba(29, 18, 21, 0.86)',
      '--text-primary': '#F2E7E7',
      '--text-secondary': '#C0A6A9',
      '--text-muted': '#8E7579',
      '--color-cream': '#F8EFEF',
      '--color-beige': '#D9C3C5',
      '--color-gold': '#D0B07C',
      '--border-subtle': 'rgba(244, 224, 226, 0.12)',
      '--border-medium': 'rgba(244, 224, 226, 0.22)',
      '--surface-cream-soft': 'rgba(244, 224, 226, 0.06)',
      '--heatmap-0': 'rgba(244, 224, 226, 0.06)',
      '--overlay-rgb': '22, 13, 15',
      '--shadow-subtle': '0 2px 10px rgba(14, 6, 8, 0.24)',
      '--shadow-card': '0 10px 28px rgba(14, 6, 8, 0.32)',
      '--shadow-modal': '0 24px 58px rgba(14, 6, 8, 0.56)'
    }
  }
];

export const DEFAULT_THEME_ID = 'winter-pine';

export const ACCENT_PRESETS = [
  { id: 'forest', name: 'Forest Green', hex: '#667A60' },
  { id: 'burgundy', name: 'Burgundy', hex: '#96545B' },
  { id: 'warm-brown', name: 'Warm Brown', hex: '#8F6E53' },
  { id: 'muted-blue', name: 'Muted Blue', hex: '#577694' },
  { id: 'olive', name: 'Olive', hex: '#7A8152' },
  { id: 'charcoal', name: 'Charcoal', hex: '#6A7178' },
  { id: 'winter-gold', name: 'Warm Gold', hex: '#B89A63' }
];

export const DEFAULT_ACCENT_HEX = '#667A60';

export const BACKGROUND_POSITIONS = [
  { id: 'center center', label: 'Center' },
  { id: 'center top', label: 'Top' },
  { id: 'center bottom', label: 'Bottom' },
  { id: 'left center', label: 'Left' },
  { id: 'right center', label: 'Right' }
];

export const BACKGROUND_MODES = [
  {
    id: 'fullscreen',
    label: 'Full-screen',
    description: 'Covers the entire window behind sidebar and workspace.'
  },
  {
    id: 'centered',
    label: 'Centered content',
    description: 'Frames your workspace in a soft centered card layout.'
  },
  {
    id: 'workspace',
    label: 'Main workspace only',
    description: 'Shows only behind the workspace; sidebar remains solid.'
  }
];

export function getThemeById(themeId) {
  return BASE_THEMES.find((t) => t.id === themeId) || BASE_THEMES[0];
}

export function normalizeHex(input) {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(trimmed)) {
    const expanded = trimmed
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) {
    return `#${trimmed.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(hex) {
  const normalized = normalizeHex(hex) || DEFAULT_ACCENT_HEX;
  const num = parseInt(normalized.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

export function getRelativeLuminance({ r, g, b }) {
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastText(hex) {
  const lum = getRelativeLuminance(hexToRgb(hex));
  return lum > 0.44 ? '#15181A' : '#F4F1EA';
}

export function shiftBrightness(hex, delta) {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const nr = clamp(r + delta);
  const ng = clamp(g + delta);
  const nb = clamp(b + delta);
  return `#${[nr, ng, nb].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

export function getAccentLabel(hex) {
  const normalized = normalizeHex(hex);
  if (!normalized) return 'Forest Green';
  const match = ACCENT_PRESETS.find((p) => p.hex.toUpperCase() === normalized);
  return match ? match.name : normalized;
}

export function applyThemeAndAccent(
  themeId,
  accentHex,
  uiTransparency = 12,
  uiBlur = 10
) {
  const theme = getThemeById(themeId);
  const root = document.documentElement;

  root.setAttribute('data-theme', theme.id);
  root.setAttribute('data-theme-mode', theme.mode);

  Object.entries(theme.vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });

  // Compute RGB triplets from the active theme surfaces for true background-only transparency
  const toRgbStr = (hex) => {
    const { r, g, b } = hexToRgb(hex);
    return `${r}, ${g}, ${b}`;
  };

  const cardRgb = toRgbStr(theme.vars['--bg-card']);
  const secondaryRgb = toRgbStr(theme.vars['--bg-secondary']);
  const sidebarRgb = toRgbStr(theme.vars['--bg-sidebar']);
  const mainRgb = toRgbStr(theme.vars['--bg-main']);

  const clampedTransparency = Math.min(70, Math.max(0, Number(uiTransparency) || 0));
  const clampedBlur = Math.min(24, Math.max(0, Number(uiBlur) || 0));
  const surfaceAlpha = Number(((100 - clampedTransparency) / 100).toFixed(2));
  const sidebarAlpha = Number(Math.min(1, surfaceAlpha + 0.05).toFixed(2));
  const secondaryAlpha = Number(Math.max(0.24, surfaceAlpha - 0.04).toFixed(2));

  root.style.setProperty('--bg-card-rgb', cardRgb);
  root.style.setProperty('--bg-secondary-rgb', secondaryRgb);
  root.style.setProperty('--bg-sidebar-rgb', sidebarRgb);
  root.style.setProperty('--bg-main-rgb', mainRgb);
  root.style.setProperty('--ui-surface-alpha', String(surfaceAlpha));
  root.style.setProperty('--ui-sidebar-alpha', String(sidebarAlpha));
  root.style.setProperty('--ui-secondary-alpha', String(secondaryAlpha));
  root.style.setProperty('--ui-blur', `${clampedBlur}px`);

  // Keep wallpaper surface aliases synced with the user's live transparency slider
  root.style.setProperty('--bg-card-wallpaper', `rgba(${cardRgb}, ${surfaceAlpha})`);
  root.style.setProperty('--bg-secondary-wallpaper', `rgba(${secondaryRgb}, ${secondaryAlpha})`);
  root.style.setProperty('--bg-sidebar-wallpaper', `rgba(${sidebarRgb}, ${sidebarAlpha})`);
  root.style.setProperty('--bg-centered-shell', `rgba(${mainRgb}, ${sidebarAlpha})`);

  const validHex = normalizeHex(accentHex) || DEFAULT_ACCENT_HEX;
  const rgb = hexToRgb(validHex);
  const rgbString = `${rgb.r}, ${rgb.g}, ${rgb.b}`;
  const lum = getRelativeLuminance(rgb);
  const hoverHex = shiftBrightness(validHex, lum > 0.55 ? -14 : 16);
  const contrastText = getContrastText(validHex);

  root.style.setProperty('--accent', validHex);
  root.style.setProperty('--accent-rgb', rgbString);
  root.style.setProperty('--accent-hover', hoverHex);
  root.style.setProperty('--accent-text', contrastText);
  root.style.setProperty('--accent-soft', `rgba(${rgbString}, ${theme.mode === 'light' ? '0.14' : '0.16'})`);
  root.style.setProperty('--accent-subtle', `rgba(${rgbString}, ${theme.mode === 'light' ? '0.09' : '0.1'})`);
  root.style.setProperty('--accent-medium', `rgba(${rgbString}, 0.28)`);
  root.style.setProperty('--accent-border', `rgba(${rgbString}, 0.48)`);
  root.style.setProperty('--border-focus', `rgba(${rgbString}, 0.72)`);
  root.style.setProperty('--color-forest', validHex);

  // GitHub-style heatmap intensity levels derived from active accent
  root.style.setProperty('--heatmap-1', `rgba(${rgbString}, 0.24)`);
  root.style.setProperty('--heatmap-2', `rgba(${rgbString}, 0.42)`);
  root.style.setProperty('--heatmap-3', `rgba(${rgbString}, 0.62)`);
  root.style.setProperty('--heatmap-4', `rgba(${rgbString}, 0.82)`);
  root.style.setProperty('--heatmap-5', validHex);
}

export function applyAccentTheme(hex) {
  applyThemeAndAccent(
    document.documentElement.getAttribute('data-theme') || DEFAULT_THEME_ID,
    hex
  );
}
