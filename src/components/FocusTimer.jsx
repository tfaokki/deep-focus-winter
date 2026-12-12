import { Pause, Play, RotateCcw, SkipForward, Target } from 'lucide-react';
import { formatTimerMs } from '../utils/date';
import './FocusTimer.css';

const MODES = [
  { id: 'focus', label: 'Focus', caption: 'FOCUS SESSION' },
  { id: 'shortBreak', label: 'Short Break', caption: 'SHORT BREAK' },
  { id: 'longBreak', label: 'Long Break', caption: 'LONG BREAK' }
];

export default function FocusTimer({
  timerState,
  tasks,
  onStart,
  onPause,
  onReset,
  onSkip,
  onSwitchMode,
  onSelectActiveTask,
  justCompleted,
  variant = 'dashboard'
}) {
  const { mode, status, remainingMs, totalDurationMs, cycleCount, activeTaskId } =
    timerState;

  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const isFocusedPage = variant === 'focused';

  const currentModeMeta = MODES.find((m) => m.id === mode) || MODES[0];

  const progress =
    totalDurationMs > 0
      ? Math.min(1, Math.max(0, 1 - remainingMs / totalDurationMs))
      : 0;

  const size = isFocusedPage ? 292 : 244;
  const strokeWidth = isFocusedPage ? 4.5 : 4;
  const center = size / 2;
  const radius = center - 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const ringColor =
    mode === 'focus'
      ? 'var(--accent)'
      : mode === 'shortBreak'
        ? 'var(--color-gold)'
        : 'var(--color-beige)';

  const openTasks = tasks.filter((t) => !t.completed);
  const activeTask = tasks.find((t) => t.id === activeTaskId) || null;
  const cycleFilled = cycleCount % 4;

  // 24 subtle clock dial ticks
  const ticks = Array.from({ length: 24 }, (_, idx) => {
    const angle = (idx * 360) / 24;
    const isMajor = idx % 6 === 0;
    return { angle, isMajor };
  });

  return (
    <section
      className={`focus-timer card-surface focus-timer--${variant} ${
        justCompleted ? 'completion-pulse' : ''
      }`}
      aria-label="Pomodoro focus timer"
    >
      <div className="focus-timer__header">
        <div className="focus-timer__modes" role="tablist" aria-label="Timer mode">
          {MODES.map((m) => {
            const active = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`focus-timer__mode-btn ${active ? 'is-active' : ''}`}
                onClick={() => onSwitchMode(m.id)}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="focus-timer__cycle" title="Pomodoro cycle toward long break">
          {[0, 1, 2, 3].map((dot) => (
            <span
              key={dot}
              className={`focus-timer__cycle-dot ${
                dot < cycleFilled ? 'is-filled' : ''
              }`}
            />
          ))}
        </div>
      </div>

      <div className="focus-timer__dial-wrap">
        <div
          className="focus-timer__dial"
          style={{ width: `${size}px`, height: `${size}px` }}
        >
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="focus-timer__svg"
            aria-hidden="true"
          >
            {/* Subtle vintage watch dial ticks */}
            {ticks.map((tick) => {
              const rad = ((tick.angle - 90) * Math.PI) / 180;
              const outerR = center - 5;
              const innerR = outerR - (tick.isMajor ? 6 : 3);
              const x1 = center + outerR * Math.cos(rad);
              const y1 = center + outerR * Math.sin(rad);
              const x2 = center + innerR * Math.cos(rad);
              const y2 = center + innerR * Math.sin(rad);
              return (
                <line
                  key={tick.angle}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={
                    tick.isMajor
                      ? 'var(--border-medium)'
                      : 'var(--border-subtle)'
                  }
                  strokeWidth={tick.isMajor ? 1.2 : 0.9}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Track circle */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth={strokeWidth}
            />

            {/* Progress arc */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform={`rotate(-90 ${center} ${center})`}
              className="focus-timer__progress-arc"
            />
          </svg>

          <div className="focus-timer__readout">
            <span className="focus-timer__session-label font-mono">
              {currentModeMeta.caption}
            </span>
            <div
              className="focus-timer__digits font-mono"
              aria-live="off"
              data-testid="timer-display"
            >
              {formatTimerMs(remainingMs)}
            </div>
            <span className="focus-timer__state-note">
              {isRunning
                ? 'In progress'
                : isPaused
                  ? 'Paused'
                  : 'Ready when you are'}
            </span>
          </div>
        </div>
      </div>

      {/* Active focus task linkage */}
      <div className="focus-timer__task-bar">
        <Target size={14} className="focus-timer__task-icon" />
        <label htmlFor={`active-task-select-${variant}`} className="sr-only">
          Active focus task
        </label>
        <select
          id={`active-task-select-${variant}`}
          className="focus-timer__task-select"
          value={activeTask && !activeTask.completed ? activeTask.id : ''}
          onChange={(e) => onSelectActiveTask(e.target.value || null)}
        >
          <option value="">Focus freely (no task linked)</option>
          {openTasks.map((task) => (
            <option key={task.id} value={task.id}>
              {task.title} ({task.completedPomodoros}/{task.estimatedPomodoros})
            </option>
          ))}
        </select>
      </div>

      <div className="focus-timer__controls">
        <button
          type="button"
          className="btn btn-secondary focus-timer__side-btn"
          onClick={onReset}
          title="Reset current timer"
          aria-label="Reset timer"
        >
          <RotateCcw size={15} />
          <span>Reset</span>
        </button>

        {isRunning ? (
          <button
            type="button"
            className="btn btn-primary focus-timer__main-btn"
            onClick={onPause}
          >
            <Pause size={16} />
            <span>Pause</span>
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary focus-timer__main-btn"
            onClick={onStart}
          >
            <Play size={16} />
            <span>{isPaused ? 'Resume' : 'Start Focus'}</span>
          </button>
        )}

        <button
          type="button"
          className="btn btn-secondary focus-timer__side-btn"
          onClick={onSkip}
          title="Skip to next session"
          aria-label="Skip session"
        >
          <span>Skip</span>
          <SkipForward size={15} />
        </button>
      </div>
    </section>
  );
}
