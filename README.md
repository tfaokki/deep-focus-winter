# For Focus Notes — Winter Edition

A calm, customizable personal productivity workspace crafted for quiet winter evenings. **For Focus Notes** combines an accurate Pomodoro timer, task planning, rich-text notebook, ambient soundscapes, persistent music player with local audio support, study analytics, a GitHub-style activity contribution graph, and deep visual personalization — all stored privately on your device with no account or backend required.

<img width="1919" height="1079" alt="изображение" src="https://github.com/user-attachments/assets/5f586688-039b-4681-9604-232d4e1b8533" />

 
---

## Main Features

### Focus & Planning
- **Accurate Pomodoro Timer** — Customizable Focus, Short Break, and Long Break intervals with a circular progress dial, cycle tracking, active task linking, subtle completion chime, and clock-synced timestamps (`endTime - Date.now()`) that stay accurate across background tabs and browser refreshes.
- **Task Manager** — Create, inline-edit, prioritize (`Low`, `Medium`, `High`), estimate Pomodoro sessions, filter (`All`, `Remaining`, `Completed`), and link tasks directly to the active focus timer.
- **Daily Progress** — Track today's completed focus sessions, total focus minutes, completed tasks, and customizable daily goal progress.

### Writing & Audio
- **Notebook (Personal Scratchpad)** — Rich-text writing workspace with headings (`H1`, `H2`), bold, italic, underline, bullet/numbered lists, interactive checklists, inline links, search, sorting, pinning, duplicating, archiving, live autosave status (`Unsaved changes` → `Saving...` → `Saved`), and a toggleable **Dark** or **Warm Paper** writing surface.
- **Music Player & Global Floating Mini-Player** — Includes built-in winter instrumental tracks plus local audio file uploads (`MP3`, `WAV`, `OGG`, `M4A`, `FLAC`) persisted in IndexedDB, playlist management, seeking, shuffle, repeat (`Off`, `All`, `One`), and a global floating mini-player that keeps music playing seamlessly across every page.
- **Ambient Soundscapes** — Six locally synthesized Web Audio atmospheres (**Rain**, **Fireplace**, **Winter Wind**, **Coffee Shop**, **Forest**, **Snowstorm**) with volume and mute controls.

### Insights & Personalization
- **Statistics** — Total focus sessions, total hours studied, current study streak, most productive day, 7-day focus history bar chart, 14-day activity summary, and recent session journal computed strictly from stored session data.
- **Activity Contribution Graph** — GitHub-inspired productivity heatmap across **3**, **6**, and **12 months** with 6 accent-tinted intensity levels, hover/click day inspection (focus minutes, Pomodoro sessions, completed tasks), and streak analytics.
- **Local User Profile** — Custom circular avatar upload (IndexedDB), editable display name, `@username`, status, biography, member-since date, and personal productivity summary.
- **Themes, Accent Colors, Wallpapers & Glass Controls** —
  - 7 built-in surface themes: **Winter Pine**, **Midnight Black**, **Pure White**, **Graphite**, **Silver**, **Midnight Blue**, and **Burgundy**.
  - Custom accent color presets plus live HEX input and native color picker.
  - Custom wallpaper upload (`JPG`, `PNG`, `WEBP` stored in IndexedDB) with preview before applying, separate darkness overlay (`0%–80%`), wallpaper blur (`0–20px`), positioning, and display modes (**Full-screen**, **Centered content**, **Main workspace only**).
  - Adjustable **Interface Transparency** (`0%–70%`) and **Interface Backdrop Blur** (`0–24px`) for frosted glass cards, panels, and navigation while keeping text and controls fully opaque and readable.
  - Optional New Year & winter snowfall animations respecting `prefers-reduced-motion`.

---

## Screenshots

### Dashboard — Winter Pine Theme

<table>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/93efaab0-3752-446c-a524-f8c0b373641e" width="100%" alt="Скриншот 1" /></td>
    <td><img src="https://github.com/user-attachments/assets/c6783c79-7e6c-42db-9d44-70d17825a4f6" width="100%" alt="Скриншот 2" /></td>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/4d221b4b-e990-4ffb-aac6-1734cf19bcab" width="100%" alt="Скриншот 3" /></td>
    <td><img src="https://github.com/user-attachments/assets/aca7b132-cbe6-4603-b55e-b989ba7695b5" width="100%" alt="Скриншот 4" /></td>
  </tr>
</table>

> Tip: Customize your workspace further in **Settings → Appearance** to preview **Pure White**, **Silver**, **Midnight Blue**, **Burgundy**, custom wallpapers, and glass transparency.

### GitHub Checklist & Profile Customization

<table>
  <tr>
    <td align="center">
      <img src="https://github.com/user-attachments/assets/b461069e-b907-442f-b7f2-03ab99134142" width="100%" alt="GitHub Checklist" />
      <br /><sub><b>GitHub-style Checklist</b></sub>
    </td>
    <td align="center">
      <img src="https://github.com/user-attachments/assets/1bcde3ce-2777-41d5-9e2b-48041e7108e3" width="100%" alt="Profile Customization" />
      <br /><sub><b>Profile Customization</b></sub>
    </td>
  </tr>
</table>

---

## Technologies Used

- **React 18** — Component-driven UI architecture
- **Vite 6** — Fast development server and production bundler
- **JavaScript (ES Modules)** — Application logic and state persistence
- **CSS3 + CSS Custom Properties** — Dynamic theme, accent, and glass surface system
- **Lucide React** — Clean icon set
- **Recharts** — Weekly focus history chart
- **Web Audio API & HTML5 Audio** — Local ambient synthesis, completion chimes, and persistent music playback
- **localStorage & IndexedDB** — Zero-backend local persistence (lightweight settings/data in `localStorage`; uploaded wallpapers, avatars, and audio tracks in `IndexedDB`)

---

## Installation

### Prerequisites
- **Node.js** `18+` (includes `npm`)

### Setup

```bash
# 1. Clone the repository
git clone <your-repository-url>
cd for-focus-notes

# 2. Install dependencies
npm install
```

---

## Running Locally

```bash
# Start the local development server (default: http://127.0.0.1:5173)
npm run dev

# Build an optimized production bundle into dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## Project Structure

```text
.
├── docs/
│   └── screenshots/
│       └── dashboard-winter-pine.png   # Verified application screenshot
├── public/
│   ├── logo.jpg                        # Application logo and favicon
│   └── music/                          # Built-in winter study instrumental WAV tracks
├── src/
│   ├── components/
│   │   ├── Activity.jsx / .css         # GitHub-style contribution heatmap & streak stats
│   │   ├── AmbientPlayer.jsx / .css    # Web Audio ambient soundscape player
│   │   ├── BackgroundLayer.jsx / .css  # Layered custom wallpaper + darkness overlay
│   │   ├── ConfirmDialog.jsx / .css    # Confirmation modal for destructive actions
│   │   ├── DailyProgress.jsx / .css    # Daily focus sessions, minutes, tasks & goal bar
│   │   ├── Dashboard.jsx / .css        # Main workspace overview
│   │   ├── FloatingMusicPlayer.jsx/.css# Persistent global expandable mini-player
│   │   ├── FocusTimer.jsx / .css       # Pomodoro countdown dial & task linker
│   │   ├── MusicPlayer.jsx / .css      # Full music library, playlists & local uploads
│   │   ├── Notebook.jsx / .css         # Rich-text scratchpad with autosave & paper mode
│   │   ├── Profile.jsx / .css          # Local profile, avatar upload & study summary
│   │   ├── Settings.jsx / .css         # Themes, accents, transparency, blur, wallpapers & timer
│   │   ├── Sidebar.jsx / .css          # Grouped desktop sidebar & responsive mobile drawer
│   │   ├── SnowfallCanvas.jsx / .css   # Optional winter snowfall background canvas
│   │   ├── Statistics.jsx / .css       # Focus analytics, 7-day chart & session journal
│   │   ├── TaskManager.jsx / .css      # Task CRUD, priorities, estimates & filtering
│   │   ├── ToastNotification.jsx / .css# Session completion & status banner
│   │   └── WinterWindowScene.jsx / .css# Seasonal winter window illustration & countdown
│   ├── styles/
│   │   ├── tokens.css                  # Theme, typography, spacing & glass CSS tokens
│   │   └── global.css                  # Base resets, utilities & motion preferences
│   ├── utils/
│   │   ├── activity.js                 # Idempotent daily activity ledger & heatmap math
│   │   ├── audioEngine.js              # Web Audio ambient generator & completion chime
│   │   ├── date.js                     # Local timezone date & timer formatting helpers
│   │   ├── mediaDb.js                  # IndexedDB storage for wallpapers, avatars & audio
│   │   ├── musicCatalog.js             # Built-in winter tracks & artwork definitions
│   │   ├── stats.js                    # Real-data focus & streak calculations
│   │   ├── storage.js                  # Structured localStorage persistence layer
│   │   └── theme.js                    # 7 surface themes, accents & glass CSS variable engine
│   ├── App.jsx / App.css               # Root state, global audio engine & page routing
│   └── main.jsx                        # Application entry point
├── index.html                          # Document head, favicon & Google Fonts
├── package.json                        # Scripts and dependencies
├── vite.config.js                      # Vite configuration
└── README.md                           # Project documentation
```

---

## Privacy & Local Storage

All user data stays exclusively in your browser:
- Settings, tasks, sessions, notes, playlists, profile fields, and activity history are stored in `localStorage`.
- Uploaded background wallpapers, profile avatars, and local music files are stored in `IndexedDB`.
- You can clear all saved data anytime from **Settings → Local Data → Reset All Data**.
