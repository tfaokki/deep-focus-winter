import { ArrowUpRight } from 'lucide-react';
import { formatFullDate, formatMinutesCompact } from '../utils/date';
import FocusTimer from './FocusTimer';
import TaskManager from './TaskManager';
import DailyProgress from './DailyProgress';
import AmbientPlayer from './AmbientPlayer';
import WinterWindowScene from './WinterWindowScene';
import './Dashboard.css';

export default function Dashboard({
  timerState,
  tasks,
  todayStats,
  overallStats,
  activitySummary,
  settings,
  ambientState,
  ambientPlaying,
  justCompleted,
  onStartTimer,
  onPauseTimer,
  onResetTimer,
  onSkipTimer,
  onSwitchMode,
  onSelectActiveTask,
  onAddTask,
  onUpdateTask,
  onToggleTask,
  onDeleteTask,
  onUpdateDailyGoal,
  onSelectSound,
  onToggleAmbient,
  onVolumeChange,
  onNavigate
}) {
  const maxWeeklyMinutes = Math.max(
    1,
    ...overallStats.weeklyHistory.map((d) => d.minutes)
  );

  return (
    <div className="dashboard page-enter">
      {/* Editorial Header */}
      <header className="dashboard__hero">
        <div className="dashboard__greeting">
          <div className="dashboard__date font-mono">{formatFullDate()}</div>
          <h1 className="dashboard__title font-serif">Good evening.</h1>
          <p className="dashboard__subtitle">
            Slow down. Focus on what matters.
          </p>
        </div>

        <WinterWindowScene enableSnowfall={settings.enableSnowfall} />
      </header>

      {/* Balanced Editorial Two-Column Grid */}
      <div className="dashboard__grid">
        {/* Primary Column: Focus Timer + Tasks */}
        <div className="dashboard__primary">
          <FocusTimer
            timerState={timerState}
            tasks={tasks}
            onStart={onStartTimer}
            onPause={onPauseTimer}
            onReset={onResetTimer}
            onSkip={onSkipTimer}
            onSwitchMode={onSwitchMode}
            onSelectActiveTask={onSelectActiveTask}
            justCompleted={justCompleted}
            variant="dashboard"
          />

          <TaskManager
            tasks={tasks}
            activeTaskId={timerState.activeTaskId}
            onAddTask={onAddTask}
            onUpdateTask={onUpdateTask}
            onToggleTask={onToggleTask}
            onDeleteTask={onDeleteTask}
            onSelectActiveTask={onSelectActiveTask}
            variant="dashboard"
          />
        </div>

        {/* Secondary Column: Daily Progress + Ambient Player + Compact Study Stats */}
        <div className="dashboard__secondary">
          <DailyProgress
            todayStats={todayStats}
            dailyGoalSessions={settings.dailyGoalSessions}
            focusMinutesSetting={settings.focusMinutes}
            onUpdateDailyGoal={onUpdateDailyGoal}
          />

          <AmbientPlayer
            selectedSoundId={ambientState.selectedSoundId}
            isPlaying={ambientPlaying}
            volume={ambientState.volume}
            onSelectSound={onSelectSound}
            onTogglePlay={onToggleAmbient}
            onVolumeChange={onVolumeChange}
          />

          {/* Compact Study Statistics Card */}
          <section className="dashboard-stats card-surface" aria-label="Study statistics summary">
            <div className="dashboard-stats__header">
              <div>
                <span className="section-kicker">STUDY RECORD</span>
                <h2 className="dashboard-stats__title font-serif">
                  Weekly Overview
                </h2>
              </div>

              <button
                type="button"
                className="btn btn-ghost dashboard-stats__link"
                onClick={() => onNavigate('statistics')}
              >
                <span>Details</span>
                <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="dashboard-stats__kpis">
              <div className="dashboard-stats__kpi">
                <span className="dashboard-stats__kpi-val font-mono">
                  {overallStats.totalSessions}
                </span>
                <span className="dashboard-stats__kpi-label">Total sessions</span>
              </div>
              <div className="dashboard-stats__kpi">
                <span className="dashboard-stats__kpi-val font-mono">
                  {overallStats.totalHours}h
                </span>
                <span className="dashboard-stats__kpi-label">Hours studied</span>
              </div>
              <div className="dashboard-stats__kpi">
                <span className="dashboard-stats__kpi-val font-mono">
                  {activitySummary ? activitySummary.currentStreak : overallStats.currentStreak}d
                </span>
                <span className="dashboard-stats__kpi-label">Current streak</span>
              </div>
            </div>

            {/* Minimal 7-day bar strip derived strictly from stored sessions */}
            <div className="dashboard-stats__bars" aria-label="Last 7 days focus minutes">
              {overallStats.weeklyHistory.map((day) => {
                const pct =
                  day.minutes > 0
                    ? Math.max(12, Math.round((day.minutes / maxWeeklyMinutes) * 100))
                    : 0;
                return (
                  <div
                    key={day.dateKey}
                    className="dashboard-stats__bar-col"
                    title={`${day.fullLabel}: ${formatMinutesCompact(day.minutes)} (${day.sessions} sessions)`}
                  >
                    <div className="dashboard-stats__bar-track">
                      <div
                        className={`dashboard-stats__bar-fill ${
                          day.minutes === 0 ? 'is-empty' : ''
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span className="dashboard-stats__bar-day font-mono">
                      {day.day.slice(0, 2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
