import { Sparkles } from 'lucide-react';
import { getDaysUntilNewYear } from '../utils/date';
import './WinterWindowScene.css';

export default function WinterWindowScene({ enableSnowfall }) {
  const daysToNewYear = getDaysUntilNewYear();
  const seasonalNote =
    daysToNewYear === 0
      ? 'Happy New Year'
      : daysToNewYear <= 45
        ? `${daysToNewYear}d to New Year`
        : 'Winter Season';

  return (
    <div className={`winter-window ${enableSnowfall ? 'is-animated' : ''}`}>
      <div className="winter-window__frame" aria-hidden="true">
        <svg
          viewBox="0 0 220 112"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="winter-window__svg"
        >
          <defs>
            <linearGradient id="winterSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#161C24" />
              <stop offset="65%" stopColor="#1F2928" />
              <stop offset="100%" stopColor="#2C3B33" />
            </linearGradient>
            <radialGradient id="lampWarmth" cx="0.88" cy="0.9" r="0.7">
              <stop offset="0%" stopColor="#D6B57B" stopOpacity="0.28" />
              <stop offset="58%" stopColor="#D6B57B" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#D6B57B" stopOpacity="0" />
            </radialGradient>
            <clipPath id="windowGlass">
              <rect x="6" y="6" width="208" height="92" rx="8" />
            </clipPath>
          </defs>

          {/* Outer rounded timber frame */}
          <rect
            x="1"
            y="1"
            width="218"
            height="104"
            rx="10"
            fill="#1D221E"
            stroke="rgba(235,226,210,0.16)"
            strokeWidth="1"
          />

          <g clipPath="url(#windowGlass)">
            <rect x="6" y="6" width="208" height="92" fill="url(#winterSky)" />

            {/* Subtle warm New Year fairy-light garland along upper eaves */}
            <path
              d="M8 15 Q58 24 110 14 Q162 24 212 15"
              stroke="rgba(235,226,210,0.2)"
              strokeWidth="0.8"
              fill="none"
            />
            <g className="winter-window__lights">
              <circle cx="30" cy="18.5" r="2.2" fill="#E3C48A" opacity="0.85" />
              <circle cx="62" cy="19.5" r="2.0" fill="#F4E4C1" opacity="0.78" />
              <circle cx="92" cy="16.5" r="2.2" fill="#E3C48A" opacity="0.85" />
              <circle cx="130" cy="17.2" r="2.0" fill="#F4E4C1" opacity="0.78" />
              <circle cx="160" cy="19.5" r="2.2" fill="#E3C48A" opacity="0.85" />
              <circle cx="192" cy="18.2" r="2.0" fill="#F4E4C1" opacity="0.8" />
            </g>

            {/* Crescent moon */}
            <circle cx="178" cy="34" r="6.8" fill="#F1ECE1" opacity="0.86" />
            <circle cx="181" cy="32" r="6.2" fill="#1A2226" />

            {/* Distant snowy hills */}
            <path
              d="M6 84 Q56 68 112 79 T214 75 L214 98 L6 98 Z"
              fill="#27342C"
            />
            <path
              d="M6 88 Q74 79 144 86 T214 84 L214 98 L6 98 Z"
              fill="#35483A"
            />

            {/* Evergreen silhouettes */}
            <g fill="#1F2C23">
              <polygon points="32,86 42,56 52,86" />
              <polygon points="48,88 56,64 64,88" />
              <polygon points="154,87 165,52 176,87" />
              <polygon points="174,89 183,63 192,89" />
            </g>

            {/* Light snow dusting */}
            <g stroke="#F1ECE1" strokeWidth="1" strokeLinecap="round" opacity="0.52">
              <path d="M40 61 L42 56 L44 61" />
              <path d="M163 57 L165 52 L167 57" />
              <path d="M181 67 L183 63 L185 67" />
            </g>

            {/* Falling snow inside window */}
            <g className="winter-window__flakes" fill="#F1ECE1">
              <circle cx="24" cy="36" r="1.2" opacity="0.68" />
              <circle cx="58" cy="48" r="1.1" opacity="0.54" />
              <circle cx="94" cy="32" r="1.3" opacity="0.62" />
              <circle cx="118" cy="54" r="1.1" opacity="0.55" />
              <circle cx="148" cy="40" r="1.2" opacity="0.55" />
              <circle cx="194" cy="46" r="1" opacity="0.62" />
              <circle cx="72" cy="68" r="1" opacity="0.48" />
              <circle cx="136" cy="70" r="1.1" opacity="0.5" />
            </g>

            <rect x="6" y="6" width="208" height="92" fill="url(#lampWarmth)" />
          </g>

          {/* Soft window mullions */}
          <line x1="110" y1="6" x2="110" y2="98" stroke="#1B201C" strokeWidth="3.5" />
          <line x1="6" y1="54" x2="214" y2="54" stroke="#1B201C" strokeWidth="3" />

          {/* Subtle warm brass clasp */}
          <rect x="108" y="51.5" width="4" height="5" rx="1.5" fill="#C2A673" opacity="0.9" />

          {/* Sill */}
          <rect
            x="0"
            y="99"
            width="220"
            height="10"
            rx="4"
            fill="#252B24"
            stroke="rgba(235,226,210,0.14)"
            strokeWidth="0.8"
          />

          {/* Steaming mug */}
          <rect x="178" y="88" width="11" height="11" rx="2.5" fill="#CFC3AF" opacity="0.88" />
          <path
            d="M189 90.5 H191.5 C192.8 90.5 193.5 91.4 193.5 92.8 C193.5 94.2 192.8 95.2 191.5 95.2 H189"
            stroke="#CFC3AF"
            strokeWidth="1.2"
            opacity="0.82"
          />
          <path
            className="winter-window__steam"
            d="M181.5 85 C181.5 82.5 183 82 183 79.5 M185.5 85 C185.5 83 187 82 187 80"
            stroke="#F1ECE1"
            strokeWidth="0.9"
            strokeLinecap="round"
            opacity="0.5"
          />
        </svg>
      </div>

      <div className="winter-window__meta">
        <span className="winter-window__status">
          <Sparkles size={11} className="winter-window__sparkle" />
          Cozy winter evening
        </span>
        <span className="winter-window__countdown font-mono">{seasonalNote}</span>
      </div>
    </div>
  );
}
