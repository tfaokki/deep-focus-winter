import { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Clock, Flame, Trophy } from 'lucide-react';
import { buildHeatmapGrid } from '../utils/activity';
import { formatMinutesCompact } from '../utils/date';
import './Activity.css';

const RANGE_OPTIONS = [
  { months: 3, label: '3 Months' },
  { months: 6, label: '6 Months' },
  { months: 12, label: '12 Months' }
];

const WEEKDAY_LABELS = [
  { row: 0, label: '' },
  { row: 1, label: 'Mon' },
  { row: 2, label: '' },
  { row: 3, label: 'Wed' },
  { row: 4, label: '' },
  { row: 5, label: 'Fri' },
  { row: 6, label: '' }
];

export default function Activity({ activityLog, activitySummary }) {
  const [rangeMonths, setRangeMonths] = useState(12);
  const [hoveredDay, setHoveredDay] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);

  const grid = useMemo(
    () => buildHeatmapGrid(activityLog, rangeMonths),
    [activityLog, rangeMonths]
  );

  // Range-scoped totals for the selected timeframe caption
  const rangeTotals = useMemo(() => {
    let minutes = 0;
    let sessions = 0;
    let tasks = 0;
    let activeDays = 0;

    grid.weeks.forEach((w) => {
      w.days.forEach((d) => {
        if (d.level >= 0) {
          minutes += d.focusMinutes;
          sessions += d.focusSessions;
          tasks += d.completedTasks;
          if (d.level > 0) activeDays += 1;
        }
      });
    });

    return { minutes, sessions, tasks, activeDays };
  }, [grid]);

  const monthByWeek = useMemo(() => {
    const lookup = new Map();
    grid.monthLabels.forEach((m) => lookup.set(m.weekIndex, m.label));
    return lookup;
  }, [grid.monthLabels]);

  const inspectedDay = hoveredDay || selectedDay;

  return (
    <div className="activity-page page-enter">
      <header className="activity-page__header">
        <div>
          <span className="section-kicker">CONSISTENCY LEDGER</span>
          <h1 className="activity-page__title font-serif">Activity</h1>
          <p className="activity-page__subtitle">
            Every square reflects your real recorded focus sessions and completed tasks.
          </p>
        </div>

        <div className="activity-range" role="tablist" aria-label="Activity time range">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.months}
              type="button"
              role="tab"
              aria-selected={rangeMonths === opt.months}
              className={`activity-range__btn ${
                rangeMonths === opt.months ? 'is-active' : ''
              }`}
              onClick={() => setRangeMonths(opt.months)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </header>

      {/* Activity Summary Metrics */}
      <section className="activity-stats" aria-label="Activity summary statistics">
        <article className="activity-stat card-surface">
          <div className="activity-stat__top">
            <span className="activity-stat__label">Total Active Days</span>
            <CalendarDays size={14} className="activity-stat__icon" />
          </div>
          <div className="activity-stat__val font-mono">
            {activitySummary.totalActiveDays}
          </div>
          <span className="activity-stat__foot">Days with study activity</span>
        </article>

        <article className="activity-stat card-surface">
          <div className="activity-stat__top">
            <span className="activity-stat__label">Current Streak</span>
            <Flame size={14} className="activity-stat__icon activity-stat__icon--gold" />
          </div>
          <div className="activity-stat__val font-mono">
            {activitySummary.currentStreak}
            <span className="activity-stat__unit">
              {activitySummary.currentStreak === 1 ? ' day' : ' days'}
            </span>
          </div>
          <span className="activity-stat__foot">Consecutive active days</span>
        </article>

        <article className="activity-stat card-surface">
          <div className="activity-stat__top">
            <span className="activity-stat__label">Longest Streak</span>
            <Trophy size={14} className="activity-stat__icon activity-stat__icon--gold" />
          </div>
          <div className="activity-stat__val font-mono">
            {activitySummary.longestStreak}
            <span className="activity-stat__unit">
              {activitySummary.longestStreak === 1 ? ' day' : ' days'}
            </span>
          </div>
          <span className="activity-stat__foot">All-time personal record</span>
        </article>

        <article className="activity-stat card-surface">
          <div className="activity-stat__top">
            <span className="activity-stat__label">Total Focus Minutes</span>
            <Clock size={14} className="activity-stat__icon" />
          </div>
          <div className="activity-stat__val font-mono">
            {activitySummary.totalFocusMinutes}m
          </div>
          <span className="activity-stat__foot font-mono">
            {formatMinutesCompact(activitySummary.totalFocusMinutes)} total
          </span>
        </article>

        <article className="activity-stat card-surface">
          <div className="activity-stat__top">
            <span className="activity-stat__label">Completed Sessions</span>
            <CheckCircle2 size={14} className="activity-stat__icon" />
          </div>
          <div className="activity-stat__val font-mono">
            {activitySummary.totalFocusSessions}
          </div>
          <span className="activity-stat__foot font-mono">
            {activitySummary.totalCompletedTasks} tasks finished
          </span>
        </article>
      </section>

      {/* Main GitHub-Style Contribution Graph */}
      <section className="heatmap-panel card-surface" aria-label="Productivity heatmap">
        <div className="heatmap-panel__header">
          <div>
            <span className="section-kicker">
              LAST {rangeMonths} MONTHS · {rangeTotals.activeDays} ACTIVE{' '}
              {rangeTotals.activeDays === 1 ? 'DAY' : 'DAYS'}
            </span>
            <h2 className="heatmap-panel__title font-serif">
              {formatMinutesCompact(rangeTotals.minutes)} focused across{' '}
              {rangeTotals.sessions}{' '}
              {rangeTotals.sessions === 1 ? 'session' : 'sessions'}
            </h2>
          </div>

          <div className="heatmap-legend" aria-label="Intensity legend">
            <span>Less</span>
            {[0, 1, 2, 3, 4, 5].map((lvl) => (
              <span
                key={lvl}
                className={`heatmap-legend__swatch level-${lvl}`}
                title={
                  lvl === 0
                    ? 'No activity'
                    : lvl === 1
                      ? '1–24 min'
                      : lvl === 2
                        ? '25–49 min'
                        : lvl === 3
                          ? '50–99 min'
                          : lvl === 4
                            ? '100–149 min'
                            : '150+ min'
                }
              />
            ))}
            <span>More</span>
          </div>
        </div>

        <div className="heatmap-scroll">
          <div className="heatmap-canvas">
            {/* Month Labels Row */}
            <div className="heatmap-months">
              <span className="heatmap-weekday-spacer" />
              <div className="heatmap-months__track">
                {grid.weeks.map((week) => (
                  <span
                    key={week.weekIndex}
                    className="heatmap-months__cell font-mono"
                  >
                    {monthByWeek.get(week.weekIndex) || ''}
                  </span>
                ))}
              </div>
            </div>

            {/* Grid Body: Weekday Labels + Week Columns */}
            <div className="heatmap-body">
              <div className="heatmap-weekdays font-mono" aria-hidden="true">
                {WEEKDAY_LABELS.map((item) => (
                  <span key={item.row} className="heatmap-weekdays__label">
                    {item.label}
                  </span>
                ))}
              </div>

              <div
                className="heatmap-weeks"
                role="grid"
                aria-label="Daily activity contribution squares"
                onMouseLeave={() => setHoveredDay(null)}
              >
                {grid.weeks.map((week) => (
                  <div key={week.weekIndex} className="heatmap-week" role="row">
                    {week.days.map((day) => {
                      if (day.level < 0) {
                        return (
                          <span
                            key={day.dateKey}
                            className="heatmap-day is-out-of-range"
                            aria-hidden="true"
                          />
                        );
                      }

                      const isSelected = selectedDay?.dateKey === day.dateKey;
                      return (
                        <button
                          key={day.dateKey}
                          type="button"
                          role="gridcell"
                          className={`heatmap-day level-${day.level} ${
                            isSelected ? 'is-selected' : ''
                          }`}
                          onMouseEnter={() => setHoveredDay(day)}
                          onFocus={() => setHoveredDay(day)}
                          onClick={() => setSelectedDay(day)}
                          aria-label={`${day.formattedDate}: ${day.focusMinutes} focus minutes, ${day.focusSessions} sessions, ${day.completedTasks} tasks completed`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Live Inspector / Tooltip Bar */}
        <div className="heatmap-inspector" aria-live="polite">
          {inspectedDay ? (
            <div className="heatmap-inspector__details">
              <span className="heatmap-inspector__date font-serif">
                {inspectedDay.formattedDate}
              </span>
              <div className="heatmap-inspector__metrics font-mono">
                <span>
                  <strong>{inspectedDay.focusMinutes}m</strong> focus
                </span>
                <span className="heatmap-inspector__sep">·</span>
                <span>
                  <strong>{inspectedDay.focusSessions}</strong>{' '}
                  {inspectedDay.focusSessions === 1 ? 'session' : 'sessions'}
                </span>
                <span className="heatmap-inspector__sep">·</span>
                <span>
                  <strong>{inspectedDay.completedTasks}</strong>{' '}
                  {inspectedDay.completedTasks === 1 ? 'task' : 'tasks'} completed
                </span>
              </div>
            </div>
          ) : (
            <span className="heatmap-inspector__hint">
              Hover or click any day square to inspect recorded focus minutes, Pomodoro sessions, and completed tasks.
            </span>
          )}
        </div>

        {/* Intensity Scale Key */}
        <div className="heatmap-scale-key font-mono">
          <span>Level 0: None</span>
          <span>L1: 1–24m</span>
          <span>L2: 25–49m</span>
          <span>L3: 50–99m</span>
          <span>L4: 100–149m</span>
          <span>L5: 150m+</span>
        </div>
      </section>
    </div>
  );
}
