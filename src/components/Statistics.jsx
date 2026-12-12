import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { Calendar, Clock, Flame, Award, Play } from 'lucide-react';
import { formatMinutesCompact, formatShortDate, formatTimeOfDay } from '../utils/date';
import './Statistics.css';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;

  return (
    <div className="stats-tooltip">
      <div className="stats-tooltip__date">{item.fullLabel}</div>
      <div className="stats-tooltip__row font-mono">
        <span>Focus time</span>
        <strong>{formatMinutesCompact(item.minutes)}</strong>
      </div>
      <div className="stats-tooltip__row font-mono">
        <span>Sessions</span>
        <strong>{item.sessions}</strong>
      </div>
    </div>
  );
}

export default function Statistics({
  overallStats,
  sessions,
  accentColor = '#667A60',
  onNavigate
}) {
  const {
    totalSessions,
    totalHours,
    totalMinutes,
    weeklyHistory,
    dailyActivity,
    mostProductiveDay,
    currentStreak,
    averageMinutesPerActiveDay
  } = overallStats;

  const focusSessions = sessions
    .filter((s) => s.mode === 'focus')
    .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));

  const maxWeeklyMinutes = Math.max(0, ...weeklyHistory.map((d) => d.minutes));
  const maxActivityMinutes = Math.max(1, ...dailyActivity.map((d) => d.minutes));

  const getIntensityLevel = (minutes) => {
    if (minutes <= 0) return 0;
    const ratio = minutes / maxActivityMinutes;
    if (ratio >= 0.75) return 3;
    if (ratio >= 0.35) return 2;
    return 1;
  };

  return (
    <div className="statistics page-enter">
      <header className="statistics__header">
        <div>
          <span className="section-kicker">FOCUS ARCHIVE</span>
          <h1 className="statistics__title font-serif">Statistics</h1>
          <p className="statistics__subtitle">
            Every metric below is calculated directly from your completed focus sessions.
          </p>
        </div>

        {totalSessions === 0 && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('timer')}
          >
            <Play size={14} />
            <span>Start First Session</span>
          </button>
        )}
      </header>

      {/* Primary KPI row */}
      <section className="statistics__kpis" aria-label="Key statistics">
        <article className="stat-card card-surface">
          <div className="stat-card__top">
            <span className="stat-card__label">Total Focus Sessions</span>
            <Clock size={15} className="stat-card__icon" />
          </div>
          <div className="stat-card__value font-mono">{totalSessions}</div>
          <div className="stat-card__foot">
            {totalMinutes > 0
              ? `${formatMinutesCompact(averageMinutesPerActiveDay)} avg / active day`
              : 'No sessions logged yet'}
          </div>
        </article>

        <article className="stat-card card-surface">
          <div className="stat-card__top">
            <span className="stat-card__label">Total Hours Studied</span>
            <Calendar size={15} className="stat-card__icon" />
          </div>
          <div className="stat-card__value font-mono">{totalHours}h</div>
          <div className="stat-card__foot font-mono">
            {totalMinutes} total minutes
          </div>
        </article>

        <article className="stat-card card-surface">
          <div className="stat-card__top">
            <span className="stat-card__label">Current Study Streak</span>
            <Flame size={15} className="stat-card__icon stat-card__icon--gold" />
          </div>
          <div className="stat-card__value font-mono">
            {currentStreak}
            <span className="stat-card__unit">
              {currentStreak === 1 ? ' day' : ' days'}
            </span>
          </div>
          <div className="stat-card__foot">
            {currentStreak > 0
              ? 'Consecutive active study days'
              : 'Complete a session today to start'}
          </div>
        </article>

        <article className="stat-card card-surface">
          <div className="stat-card__top">
            <span className="stat-card__label">Most Productive Day</span>
            <Award size={15} className="stat-card__icon stat-card__icon--gold" />
          </div>
          <div className="stat-card__value font-mono stat-card__value--sm">
            {mostProductiveDay ? mostProductiveDay.label : '—'}
          </div>
          <div className="stat-card__foot font-mono">
            {mostProductiveDay
              ? `${formatMinutesCompact(mostProductiveDay.minutes)} · ${mostProductiveDay.sessions} sessions`
              : 'Awaiting first record'}
          </div>
        </article>
      </section>

      {/* Weekly Focus History Chart */}
      <section className="statistics__panel card-surface" aria-label="Weekly focus history">
        <div className="statistics__panel-header">
          <div>
            <span className="section-kicker">LAST 7 DAYS</span>
            <h2 className="statistics__panel-title font-serif">
              Weekly Focus History
            </h2>
          </div>
          <span className="statistics__panel-note font-mono">Minutes per day</span>
        </div>

        <div className="statistics__chart-wrap">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={weeklyHistory}
              margin={{ top: 12, right: 8, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                stroke="var(--border-subtle)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                axisLine={{ stroke: 'var(--border-subtle)' }}
                tickLine={false}
                tick={{
                  fill: 'var(--text-secondary)',
                  fontSize: 11.5,
                  fontFamily: 'JetBrains Mono, monospace'
                }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: 'var(--text-muted)',
                  fontSize: 11,
                  fontFamily: 'JetBrains Mono, monospace'
                }}
                unit="m"
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: 'var(--surface-cream-soft)' }}
              />
              <Bar dataKey="minutes" radius={[3, 3, 0, 0]} maxBarSize={42}>
                {weeklyHistory.map((entry) => {
                  const isBest =
                    maxWeeklyMinutes > 0 && entry.minutes === maxWeeklyMinutes;
                  return (
                    <Cell
                      key={entry.dateKey}
                      fill={isBest ? '#B79A68' : accentColor}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Bottom Two-Column: 14-Day Daily Activity + Recent Session Log */}
      <div className="statistics__lower-grid">
        <section className="statistics__panel card-surface" aria-label="Daily activity">
          <div className="statistics__panel-header">
            <div>
              <span className="section-kicker">CONSISTENCY</span>
              <h2 className="statistics__panel-title font-serif">
                Daily Activity (14 Days)
              </h2>
            </div>
            <div className="activity-legend" aria-hidden="true">
              <span>Less</span>
              <span className="activity-cell level-0" />
              <span className="activity-cell level-1" />
              <span className="activity-cell level-2" />
              <span className="activity-cell level-3" />
              <span>More</span>
            </div>
          </div>

          <div className="activity-grid">
            {dailyActivity.map((day) => {
              const level = getIntensityLevel(day.minutes);
              return (
                <div
                  key={day.dateKey}
                  className={`activity-tile level-${level}`}
                  title={`${day.fullLabel}: ${formatMinutesCompact(day.minutes)} (${day.sessions} sessions)`}
                >
                  <span className="activity-tile__day font-mono">
                    {day.shortDate}
                  </span>
                  <span className="activity-tile__mins font-mono">
                    {day.minutes > 0 ? `${day.minutes}m` : '—'}
                  </span>
                  <span className="activity-tile__sess">
                    {day.sessions > 0
                      ? `${day.sessions} ${day.sessions === 1 ? 'session' : 'sessions'}`
                      : 'Rest'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="statistics__panel card-surface" aria-label="Recent focus log">
          <div className="statistics__panel-header">
            <div>
              <span className="section-kicker">SESSION JOURNAL</span>
              <h2 className="statistics__panel-title font-serif">
                Recent Sessions
              </h2>
            </div>
            <span className="statistics__panel-note font-mono">
              {focusSessions.length} recorded
            </span>
          </div>

          {focusSessions.length === 0 ? (
            <div className="statistics__empty-log">
              <p>No completed focus sessions yet.</p>
              <span>
                Finish a Pomodoro session to see your study journal build naturally here.
              </span>
            </div>
          ) : (
            <ul className="session-log">
              {focusSessions.slice(0, 10).map((session) => (
                <li key={session.id} className="session-log__item">
                  <div className="session-log__left">
                    <span className="session-log__dot" />
                    <div className="session-log__info">
                      <span className="session-log__task">
                        {session.taskTitle || 'Unlinked focus session'}
                      </span>
                      <span className="session-log__meta font-mono">
                        {formatShortDate(session.dateKey)} ·{' '}
                        {formatTimeOfDay(session.completedAt)}
                      </span>
                    </div>
                  </div>
                  <span className="session-log__duration font-mono">
                    {session.durationMinutes}m
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
