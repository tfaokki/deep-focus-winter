import {
  Activity as ActivityIcon,
  BarChart3,
  BookOpen,
  CheckSquare,
  LayoutDashboard,
  Music,
  Settings,
  Snowflake,
  Timer,
  User,
  Volume2,
  X
} from 'lucide-react';
import { formatSidebarDate, formatTimerMs } from '../utils/date';
import { AMBIENT_SOUNDS } from '../utils/audioEngine';
import { getThemeById } from '../utils/theme';
import './Sidebar.css';

const NAV_GROUPS = [
  {
    title: 'WORKSPACE',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'timer', label: 'Focus Timer', icon: Timer },
      { id: 'tasks', label: 'Tasks', icon: CheckSquare },
      { id: 'notebook', label: 'Notebook', icon: BookOpen },
      { id: 'music', label: 'Music', icon: Music }
    ]
  },
  {
    title: 'INSIGHTS',
    items: [
      { id: 'statistics', label: 'Statistics', icon: BarChart3 },
      { id: 'activity', label: 'Activity', icon: ActivityIcon }
    ]
  },
  {
    title: 'PERSONAL',
    items: [
      { id: 'profile', label: 'Profile', icon: User },
      { id: 'settings', label: 'Settings', icon: Settings }
    ]
  }
];

function getInitials(name) {
  const parts = (name || 'FN').trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0] || 'FN').slice(0, 2).toUpperCase();
}

export default function Sidebar({
  activePage,
  onNavigate,
  timerState,
  remainingTasksCount,
  activeNotesCount,
  musicPlaying,
  ambientPlaying,
  selectedSoundId,
  onToggleAmbient,
  profile,
  avatarUrl,
  themeId,
  accentColor,
  isOpen,
  onClose
}) {
  const activeSound = AMBIENT_SOUNDS.find((s) => s.id === selectedSoundId);
  const currentTheme = getThemeById(themeId);

  const handleSelect = (pageId) => {
    onNavigate(pageId);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar__top">
          <div className="sidebar__brand-row">
            <button
              type="button"
              className="sidebar__brand"
              onClick={() => handleSelect('dashboard')}
            >
              <span className="sidebar__logo-frame">
                <img
                  src="/logo.jpg"
                  alt="For Focus Notes logo"
                  className="sidebar__logo-img"
                />
              </span>
              <span className="sidebar__brand-text">
                <span className="sidebar__brand-title font-display">
                  For Focus Notes
                </span>
                <span className="sidebar__brand-sub font-mono">
                  WINTER EDITION
                </span>
              </span>
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-icon sidebar__close"
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              <X size={16} />
            </button>
          </div>

          <nav className="sidebar__groups">
            {NAV_GROUPS.map((group) => (
              <div key={group.title} className="sidebar__group">
                <div className="sidebar__group-label">{group.title}</div>
                <div className="sidebar__nav">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`sidebar__nav-item ${isActive ? 'is-active' : ''}`}
                        onClick={() => handleSelect(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <span className="sidebar__nav-left">
                          <Icon size={16} strokeWidth={1.8} />
                          <span>{item.label}</span>
                        </span>

                        {item.id === 'timer' && timerState.status === 'running' && (
                          <span className="sidebar__badge sidebar__badge--accent font-mono">
                            {formatTimerMs(timerState.remainingMs)}
                          </span>
                        )}

                        {item.id === 'tasks' && remainingTasksCount > 0 && (
                          <span className="sidebar__badge font-mono">
                            {remainingTasksCount}
                          </span>
                        )}

                        {item.id === 'notebook' && activeNotesCount > 0 && (
                          <span className="sidebar__badge font-mono">
                            {activeNotesCount}
                          </span>
                        )}

                        {item.id === 'music' && musicPlaying && (
                          <span className="sidebar__badge sidebar__badge--accent font-mono">
                            PLAY
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="sidebar__bottom">
          {ambientPlaying && activeSound && (
            <button
              type="button"
              className="sidebar__ambient-pill"
              onClick={onToggleAmbient}
              title="Click to pause ambient sound"
            >
              <Volume2 size={13} className="sidebar__ambient-icon" />
              <span className="sidebar__ambient-label">{activeSound.label}</span>
              <span className="sidebar__ambient-state font-mono">ON</span>
            </button>
          )}

          {/* Profile & Theme Footer */}
          <button
            type="button"
            className={`sidebar__profile-btn ${
              activePage === 'profile' ? 'is-active' : ''
            }`}
            onClick={() => handleSelect('profile')}
            title="Open Profile"
          >
            <span className="sidebar__avatar">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={profile.displayName}
                  className="sidebar__avatar-img"
                />
              ) : (
                <span className="sidebar__avatar-initials font-display">
                  {getInitials(profile.displayName)}
                </span>
              )}
            </span>

            <span className="sidebar__profile-meta">
              <span className="sidebar__username font-mono">
                @{profile.username}
              </span>
              <span className="sidebar__theme-indicator">
                <span
                  className="sidebar__theme-dot"
                  style={{ backgroundColor: accentColor }}
                />
                <span>{currentTheme.name}</span>
              </span>
            </span>
          </button>

          <div className="sidebar__footer-meta">
            <span className="sidebar__date font-mono">{formatSidebarDate()}</span>
            <span className="sidebar__edition">
              <Snowflake size={11} strokeWidth={1.7} className="sidebar__snowflake" />
              <span>New Year</span>
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
