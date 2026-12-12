import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Camera,
  Check,
  CheckSquare,
  Clock,
  Edit3,
  Flame,
  Trash2,
  TrendingUp,
  X
} from 'lucide-react';
import { validateImageFile } from '../utils/mediaDb';
import { formatMinutesCompact, formatShortDate, parseDateKey } from '../utils/date';
import { buildHeatmapGrid } from '../utils/activity';
import './Profile.css';

const BIO_MAX_LENGTH = 240;

function getInitials(name) {
  const parts = (name || 'DF').trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (parts[0] || 'DF').slice(0, 2).toUpperCase();
}

function formatMemberSince(dateKey) {
  try {
    const d = parseDateKey(dateKey);
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).format(d);
  } catch {
    return dateKey;
  }
}

export default function Profile({
  profile,
  avatarUrl,
  overallStats,
  activitySummary,
  activityLog,
  totalCompletedTasks,
  onUpdateProfile,
  onSaveAvatar,
  onRemoveAvatar,
  onNavigate
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    displayName: profile.displayName,
    username: profile.username,
    bio: profile.bio,
    status: profile.status,
    memberSince: profile.memberSince
  });

  const [avatarPreviewFile, setAvatarPreviewFile] = useState(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState(null);
  const [avatarError, setAvatarError] = useState(null);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setForm({
      displayName: profile.displayName,
      username: profile.username,
      bio: profile.bio,
      status: profile.status,
      memberSince: profile.memberSince
    });
  }, [profile]);

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
    };
  }, [avatarPreviewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validateImageFile(file, { maxSizeMB: 5 });
    if (!check.valid) {
      setAvatarError(check.error);
      return;
    }

    setAvatarError(null);
    if (avatarPreviewUrl) {
      URL.revokeObjectURL(avatarPreviewUrl);
    }
    setAvatarPreviewFile(file);
    setAvatarPreviewUrl(URL.createObjectURL(file));
  };

  const handleApplyAvatar = async () => {
    if (!avatarPreviewFile) return;
    setSavingAvatar(true);
    setAvatarError(null);
    try {
      await onSaveAvatar(avatarPreviewFile);
      if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
      setAvatarPreviewFile(null);
      setAvatarPreviewUrl(null);
    } catch {
      setAvatarError('Could not save avatar image locally.');
    } finally {
      setSavingAvatar(false);
    }
  };

  const handleCancelAvatarPreview = () => {
    if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
    setAvatarPreviewFile(null);
    setAvatarPreviewUrl(null);
    setAvatarError(null);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const cleanedName = form.displayName.trim() || 'Study Desk';
    const cleanedUsername =
      form.username.trim().replace(/^@+/, '').replace(/\s+/g, '_') || 'winter_focus';
    onUpdateProfile({
      displayName: cleanedName,
      username: cleanedUsername,
      bio: form.bio.slice(0, BIO_MAX_LENGTH).trim(),
      status: form.status.trim() || 'In quiet study',
      memberSince: form.memberSince || profile.memberSince
    });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setForm({
      displayName: profile.displayName,
      username: profile.username,
      bio: profile.bio,
      status: profile.status,
      memberSince: profile.memberSince
    });
    setIsEditing(false);
  };

  // Recent 12-week mini strip for the profile activity summary
  const miniGrid = buildHeatmapGrid(activityLog, 3);
  const displayedAvatar = avatarPreviewUrl || avatarUrl;

  return (
    <div className="profile-page page-enter">
      <header className="profile-page__header">
        <div>
          <span className="section-kicker">LOCAL WORKSPACE PROFILE</span>
          <h1 className="profile-page__title font-serif">Profile</h1>
          <p className="profile-page__subtitle">
            Your personal study identity and real productivity record, stored privately on this device.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setIsEditing(true)}
          >
            <Edit3 size={14} />
            <span>Edit Profile</span>
          </button>
        )}
      </header>

      {/* Identity Card */}
      <section className="profile-identity card-surface" aria-label="Profile details">
        <div className="profile-identity__avatar-col">
          <div className="profile-avatar">
            {displayedAvatar ? (
              <img
                src={displayedAvatar}
                alt={`${profile.displayName} avatar`}
                className="profile-avatar__img"
              />
            ) : (
              <span className="profile-avatar__initials font-serif">
                {getInitials(profile.displayName)}
              </span>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={handleFileChange}
            aria-label="Upload profile picture"
          />

          {avatarPreviewFile ? (
            <div className="profile-avatar__preview-actions">
              <span className="profile-avatar__preview-note font-mono">
                Preview ready
              </span>
              <div className="profile-avatar__btn-row">
                <button
                  type="button"
                  className="btn btn-primary profile-avatar__btn"
                  onClick={handleApplyAvatar}
                  disabled={savingAvatar}
                >
                  <Check size={13} />
                  <span>{savingAvatar ? 'Saving...' : 'Apply'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary profile-avatar__btn"
                  onClick={handleCancelAvatarPreview}
                >
                  <X size={13} />
                  <span>Cancel</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="profile-avatar__btn-row">
              <button
                type="button"
                className="btn btn-secondary profile-avatar__btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={13} />
                <span>{avatarUrl ? 'Change' : 'Upload'}</span>
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  className="btn btn-ghost profile-avatar__btn"
                  onClick={onRemoveAvatar}
                  title="Remove avatar"
                >
                  <Trash2 size={13} />
                  <span>Remove</span>
                </button>
              )}
            </div>
          )}

          {avatarError && (
            <p className="profile-avatar__error" role="alert">
              {avatarError}
            </p>
          )}
        </div>

        <div className="profile-identity__info-col">
          {isEditing ? (
            <form className="profile-form" onSubmit={handleSaveProfile}>
              <div className="profile-form__row">
                <div className="profile-form__field">
                  <label htmlFor="profile-display-name" className="profile-form__label">
                    Display name
                  </label>
                  <input
                    id="profile-display-name"
                    type="text"
                    className="input-field"
                    value={form.displayName}
                    maxLength={48}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, displayName: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="profile-form__field">
                  <label htmlFor="profile-username" className="profile-form__label">
                    Username
                  </label>
                  <div className="profile-form__at-wrap">
                    <span className="profile-form__at font-mono">@</span>
                    <input
                      id="profile-username"
                      type="text"
                      className="input-field font-mono"
                      value={form.username}
                      maxLength={32}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, username: e.target.value }))
                      }
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="profile-form__row">
                <div className="profile-form__field">
                  <label htmlFor="profile-status" className="profile-form__label">
                    Personal status
                  </label>
                  <input
                    id="profile-status"
                    type="text"
                    className="input-field"
                    placeholder="e.g. Evening study session"
                    value={form.status}
                    maxLength={60}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, status: e.target.value }))
                    }
                  />
                </div>

                <div className="profile-form__field">
                  <label htmlFor="profile-member-since" className="profile-form__label">
                    Member since
                  </label>
                  <input
                    id="profile-member-since"
                    type="date"
                    className="input-field font-mono"
                    value={form.memberSince}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, memberSince: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="profile-form__field">
                <div className="profile-form__label-row">
                  <label htmlFor="profile-bio" className="profile-form__label">
                    Short biography
                  </label>
                  <span className="profile-form__counter font-mono">
                    {form.bio.length}/{BIO_MAX_LENGTH}
                  </span>
                </div>
                <textarea
                  id="profile-bio"
                  rows={3}
                  maxLength={BIO_MAX_LENGTH}
                  className="textarea-field"
                  placeholder="Write a brief note about what you're studying or building..."
                  value={form.bio}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, bio: e.target.value }))
                  }
                />
              </div>

              <div className="profile-form__actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Check size={14} />
                  <span>Save Profile</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-view">
              <div className="profile-view__top">
                <div>
                  <h2 className="profile-view__name font-serif">
                    {profile.displayName}
                  </h2>
                  <div className="profile-view__handle font-mono">
                    @{profile.username}
                  </div>
                </div>

                {profile.status && (
                  <span className="profile-view__status">
                    <span className="profile-view__status-dot" />
                    {profile.status}
                  </span>
                )}
              </div>

              <p className="profile-view__bio">
                {profile.bio || 'No biography written yet.'}
              </p>

              <div className="profile-view__meta font-mono">
                <span className="profile-view__meta-item">
                  <img
                    src="/logo.jpg"
                    alt="For Focus Notes"
                    className="profile-view__brand-logo"
                  />
                  For Focus Notes
                </span>
                <span className="profile-view__meta-sep">·</span>
                <span className="profile-view__meta-item">
                  <Calendar size={12} />
                  Member since {formatMemberSince(profile.memberSince)}
                </span>
                <span className="profile-view__meta-sep">·</span>
                <span>Local workspace</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Real Productivity Dashboard */}
      <section className="profile-metrics" aria-label="Productivity summary">
        <article className="profile-metric card-surface">
          <div className="profile-metric__top">
            <span className="profile-metric__label">Total Focus Hours</span>
            <Clock size={14} className="profile-metric__icon" />
          </div>
          <div className="profile-metric__val font-mono">
            {overallStats.totalHours}h
          </div>
          <span className="profile-metric__sub font-mono">
            {overallStats.totalMinutes} minutes logged
          </span>
        </article>

        <article className="profile-metric card-surface">
          <div className="profile-metric__top">
            <span className="profile-metric__label">Completed Sessions</span>
            <Check size={14} className="profile-metric__icon" />
          </div>
          <div className="profile-metric__val font-mono">
            {overallStats.totalSessions}
          </div>
          <span className="profile-metric__sub">Pomodoro blocks</span>
        </article>

        <article className="profile-metric card-surface">
          <div className="profile-metric__top">
            <span className="profile-metric__label">Completed Tasks</span>
            <CheckSquare size={14} className="profile-metric__icon" />
          </div>
          <div className="profile-metric__val font-mono">
            {totalCompletedTasks}
          </div>
          <span className="profile-metric__sub">Checked off</span>
        </article>

        <article className="profile-metric card-surface">
          <div className="profile-metric__top">
            <span className="profile-metric__label">Current Streak</span>
            <Flame size={14} className="profile-metric__icon profile-metric__icon--gold" />
          </div>
          <div className="profile-metric__val font-mono">
            {activitySummary.currentStreak}
            <span className="profile-metric__unit">d</span>
          </div>
          <span className="profile-metric__sub font-mono">
            Best: {activitySummary.longestStreak}d
          </span>
        </article>

        <article className="profile-metric card-surface">
          <div className="profile-metric__top">
            <span className="profile-metric__label">Daily Average</span>
            <TrendingUp size={14} className="profile-metric__icon" />
          </div>
          <div className="profile-metric__val font-mono">
            {formatMinutesCompact(activitySummary.dailyAverageMinutes)}
          </div>
          <span className="profile-metric__sub font-mono">
            Across {activitySummary.totalActiveDays} active{' '}
            {activitySummary.totalActiveDays === 1 ? 'day' : 'days'}
          </span>
        </article>
      </section>

      {/* Compact Activity Summary Card */}
      <section className="profile-activity card-surface" aria-label="Recent activity overview">
        <div className="profile-activity__header">
          <div>
            <span className="section-kicker">RECENT CONSISTENCY (3 MONTHS)</span>
            <h2 className="profile-activity__title font-serif">Activity Summary</h2>
          </div>

          <button
            type="button"
            className="btn btn-secondary profile-activity__link"
            onClick={() => onNavigate('activity')}
          >
            <span>Open Activity Graph</span>
            <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="profile-activity__scroll">
          <div className="profile-activity__grid">
            {miniGrid.weeks.map((week) => (
              <div key={week.weekIndex} className="profile-activity__col">
                {week.days.map((day) => (
                  <span
                    key={day.dateKey}
                    className={`profile-activity__cell ${
                      day.level < 0 ? 'is-hidden' : `level-${day.level}`
                    }`}
                    title={
                      day.level >= 0
                        ? `${formatShortDate(day.dateKey)}: ${day.focusMinutes}m · ${day.focusSessions} sessions · ${day.completedTasks} tasks`
                        : ''
                    }
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
