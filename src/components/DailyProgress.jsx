import { useState } from 'react';
import { Check, SlidersHorizontal } from 'lucide-react';
import { formatMinutesCompact } from '../utils/date';
import './DailyProgress.css';

export default function DailyProgress({
  todayStats,
  dailyGoalSessions,
  focusMinutesSetting,
  onUpdateDailyGoal
}) {
  const [editingGoal, setEditingGoal] = useState(false);

  const { completedSessions, totalFocusMinutes, completedTasksToday } = todayStats;
  const goalPct =
    dailyGoalSessions > 0
      ? Math.min(100, Math.round((completedSessions / dailyGoalSessions) * 100))
      : 0;
  const goalReached = completedSessions >= dailyGoalSessions && dailyGoalSessions > 0;
  const targetMinutes = dailyGoalSessions * focusMinutesSetting;

  return (
    <section className="daily-progress card-surface" aria-label="Daily progress">
      <div className="daily-progress__header">
        <div>
          <span className="section-kicker">TODAY&apos;S RHYTHM</span>
          <h2 className="daily-progress__title font-serif">Daily Progress</h2>
        </div>

        <button
          type="button"
          className="btn btn-ghost daily-progress__goal-toggle"
          onClick={() => setEditingGoal((prev) => !prev)}
          aria-expanded={editingGoal}
        >
          {editingGoal ? <Check size={13} /> : <SlidersHorizontal size={13} />}
          <span>{editingGoal ? 'Done' : 'Goal'}</span>
        </button>
      </div>

      {editingGoal && (
        <div className="daily-progress__goal-editor">
          <span className="daily-progress__goal-label">Daily focus target</span>
          <div className="daily-progress__goal-stepper">
            <button
              type="button"
              className="daily-progress__step-btn"
              onClick={() => onUpdateDailyGoal(Math.max(1, dailyGoalSessions - 1))}
              aria-label="Decrease daily session goal"
            >
              -
            </button>
            <span className="daily-progress__step-val font-mono">
              {dailyGoalSessions} sessions
            </span>
            <button
              type="button"
              className="daily-progress__step-btn"
              onClick={() => onUpdateDailyGoal(Math.min(24, dailyGoalSessions + 1))}
              aria-label="Increase daily session goal"
            >
              +
            </button>
          </div>
        </div>
      )}

      {/* Main goal bar */}
      <div className="daily-progress__goal-block">
        <div className="daily-progress__bar-meta">
          <span className="daily-progress__bar-label">
            Daily Goal
            <span className="daily-progress__bar-sub">
              {' '}
              ({formatMinutesCompact(targetMinutes)} target)
            </span>
          </span>
          <span
            className={`daily-progress__bar-pct font-mono ${
              goalReached ? 'is-reached' : ''
            }`}
          >
            {goalPct}%
          </span>
        </div>

        <div
          className="daily-progress__track"
          role="progressbar"
          aria-valuenow={goalPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Daily focus goal progress"
        >
          <div
            className={`daily-progress__fill ${goalReached ? 'is-reached' : ''}`}
            style={{ width: `${goalPct}%` }}
          />
        </div>
      </div>

      {/* Three quiet metric tiles */}
      <div className="daily-progress__metrics">
        <div className="daily-progress__metric">
          <span className="daily-progress__metric-value font-mono">
            {completedSessions}
            <span className="daily-progress__metric-denom">/{dailyGoalSessions}</span>
          </span>
          <span className="daily-progress__metric-label">Focus sessions</span>
        </div>

        <div className="daily-progress__metric">
          <span className="daily-progress__metric-value font-mono">
            {formatMinutesCompact(totalFocusMinutes)}
          </span>
          <span className="daily-progress__metric-label">Focus time</span>
        </div>

        <div className="daily-progress__metric">
          <span className="daily-progress__metric-value font-mono">
            {completedTasksToday}
          </span>
          <span className="daily-progress__metric-label">Tasks done</span>
        </div>
      </div>
    </section>
  );
}
