import { useState } from 'react';
import {
  Check,
  Pencil,
  Plus,
  Target,
  Trash2,
  X
} from 'lucide-react';
import './TaskManager.css';

const PRIORITY_META = {
  high: { label: 'High', className: 'priority--high' },
  medium: { label: 'Medium', className: 'priority--medium' },
  low: { label: 'Low', className: 'priority--low' }
};

export default function TaskManager({
  tasks,
  activeTaskId,
  onAddTask,
  onUpdateTask,
  onToggleTask,
  onDeleteTask,
  onSelectActiveTask,
  variant = 'dashboard'
}) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(2);
  const [filter, setFilter] = useState('all'); // 'all' | 'remaining' | 'completed'

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPriority, setEditPriority] = useState('medium');
  const [editEstimate, setEditEstimate] = useState(2);

  const remainingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'remaining') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  // Sort: incomplete first (High -> Medium -> Low, newest first), then completed
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (!a.completed) {
      const pDiff =
        (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1);
      if (pDiff !== 0) return pDiff;
    }
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask({
      title: trimmed,
      priority,
      estimatedPomodoros: Math.max(1, Math.min(12, Number(estimatedPomodoros) || 1))
    });
    setTitle('');
    setPriority('medium');
    setEstimatedPomodoros(2);
  };

  const startEditing = (task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditPriority(task.priority || 'medium');
    setEditEstimate(task.estimatedPomodoros || 1);
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const saveEdit = (e, taskId) => {
    e.preventDefault();
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    onUpdateTask(taskId, {
      title: trimmed,
      priority: editPriority,
      estimatedPomodoros: Math.max(1, Math.min(12, Number(editEstimate) || 1))
    });
    setEditingId(null);
  };

  return (
    <section
      className={`task-manager card-surface task-manager--${variant}`}
      aria-label="Task manager"
    >
      <div className="task-manager__header">
        <div>
          <span className="section-kicker">TODAY&apos;S PLAN</span>
          <h2 className="task-manager__title font-serif">Tasks</h2>
        </div>

        <div className="task-manager__summary font-mono">
          <span>{remainingCount} remaining</span>
          <span className="task-manager__sep">·</span>
          <span>{completedCount} done</span>
        </div>
      </div>

      {/* Add new task form */}
      <form className="task-manager__form" onSubmit={handleSubmit}>
        <div className="task-manager__input-row">
          <input
            type="text"
            className="input-field task-manager__title-input"
            placeholder="Add a study task or reading chapter..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={140}
            aria-label="New task title"
          />
          <button
            type="submit"
            className="btn btn-primary task-manager__add-btn"
            disabled={!title.trim()}
          >
            <Plus size={15} />
            <span>Add</span>
          </button>
        </div>

        <div className="task-manager__meta-row">
          <div className="task-manager__field">
            <label htmlFor={`task-priority-${variant}`} className="task-manager__label">
              Priority
            </label>
            <select
              id={`task-priority-${variant}`}
              className="task-manager__select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="task-manager__field">
            <label htmlFor={`task-estimate-${variant}`} className="task-manager__label">
              Est. Pomodoros
            </label>
            <div className="task-manager__stepper">
              <button
                type="button"
                className="task-manager__step-btn"
                onClick={() => setEstimatedPomodoros((v) => Math.max(1, v - 1))}
                aria-label="Decrease estimated sessions"
              >
                -
              </button>
              <input
                id={`task-estimate-${variant}`}
                type="number"
                min={1}
                max={12}
                value={estimatedPomodoros}
                onChange={(e) =>
                  setEstimatedPomodoros(
                    Math.max(1, Math.min(12, Number(e.target.value) || 1))
                  )
                }
                className="task-manager__step-input font-mono"
              />
              <button
                type="button"
                className="task-manager__step-btn"
                onClick={() => setEstimatedPomodoros((v) => Math.min(12, v + 1))}
                aria-label="Increase estimated sessions"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Filter tabs */}
      <div className="task-manager__filters" role="tablist" aria-label="Filter tasks">
        {[
          { id: 'all', label: 'All', count: tasks.length },
          { id: 'remaining', label: 'Remaining', count: remainingCount },
          { id: 'completed', label: 'Completed', count: completedCount }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            className={`task-manager__filter-btn ${filter === tab.id ? 'is-active' : ''}`}
            onClick={() => setFilter(tab.id)}
          >
            <span>{tab.label}</span>
            <span className="task-manager__filter-count font-mono">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Task list */}
      {sortedTasks.length === 0 ? (
        <div className="task-manager__empty">
          <p className="task-manager__empty-title">
            {tasks.length === 0
              ? 'Your desk is clear.'
              : filter === 'completed'
                ? 'No completed tasks yet.'
                : 'All tasks are complete.'}
          </p>
          <p className="task-manager__empty-sub">
            {tasks.length === 0
              ? 'Write down one meaningful thing to focus on this evening.'
              : 'Switch filters above to view your full list.'}
          </p>
        </div>
      ) : (
        <ul className="task-manager__list">
          {sortedTasks.map((task) => {
            const isEditing = editingId === task.id;
            const isActiveFocus = activeTaskId === task.id && !task.completed;
            const pMeta = PRIORITY_META[task.priority] || PRIORITY_META.medium;

            if (isEditing) {
              return (
                <li key={task.id} className="task-item task-item--editing">
                  <form
                    className="task-item__edit-form"
                    onSubmit={(e) => saveEdit(e, task.id)}
                  >
                    <input
                      type="text"
                      className="input-field"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      maxLength={140}
                      autoFocus
                      aria-label="Edit task title"
                    />
                    <div className="task-item__edit-controls">
                      <select
                        className="task-manager__select"
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value)}
                        aria-label="Edit task priority"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>

                      <div className="task-manager__stepper">
                        <button
                          type="button"
                          className="task-manager__step-btn"
                          onClick={() => setEditEstimate((v) => Math.max(1, v - 1))}
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={editEstimate}
                          onChange={(e) =>
                            setEditEstimate(
                              Math.max(1, Math.min(12, Number(e.target.value) || 1))
                            )
                          }
                          className="task-manager__step-input font-mono"
                          aria-label="Edit estimated pomodoros"
                        />
                        <button
                          type="button"
                          className="task-manager__step-btn"
                          onClick={() => setEditEstimate((v) => Math.min(12, v + 1))}
                        >
                          +
                        </button>
                      </div>

                      <div className="task-item__edit-btns">
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          onClick={cancelEditing}
                          aria-label="Cancel editing"
                        >
                          <X size={15} />
                        </button>
                        <button
                          type="submit"
                          className="btn btn-primary task-item__save-btn"
                          disabled={!editTitle.trim()}
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </form>
                </li>
              );
            }

            return (
              <li
                key={task.id}
                className={`task-item ${task.completed ? 'is-completed' : ''} ${
                  isActiveFocus ? 'is-active-focus' : ''
                }`}
              >
                <button
                  type="button"
                  className={`task-item__checkbox ${task.completed ? 'is-checked' : ''}`}
                  onClick={() => onToggleTask(task.id)}
                  aria-label={
                    task.completed
                      ? `Mark "${task.title}" as incomplete`
                      : `Mark "${task.title}" as completed`
                  }
                >
                  {task.completed && <Check size={12} strokeWidth={2.5} />}
                </button>

                <div className="task-item__content">
                  <div className="task-item__title">{task.title}</div>
                  <div className="task-item__meta">
                    <span className={`task-item__priority ${pMeta.className}`}>
                      <span className="task-item__priority-dot" />
                      {pMeta.label}
                    </span>
                    <span className="task-item__pomos font-mono">
                      {task.completedPomodoros || 0}/{task.estimatedPomodoros || 1} sessions
                    </span>
                    {isActiveFocus && (
                      <span className="task-item__active-tag font-mono">ACTIVE</span>
                    )}
                  </div>
                </div>

                <div className="task-item__actions">
                  {!task.completed && (
                    <button
                      type="button"
                      className={`btn btn-ghost btn-icon task-item__action-btn ${
                        isActiveFocus ? 'is-pinned' : ''
                      }`}
                      onClick={() =>
                        onSelectActiveTask(isActiveFocus ? null : task.id)
                      }
                      title={
                        isActiveFocus
                          ? 'Unlink from timer'
                          : 'Focus on this task'
                      }
                      aria-label={
                        isActiveFocus
                          ? `Unlink "${task.title}" from timer`
                          : `Focus on "${task.title}"`
                      }
                    >
                      <Target size={14} />
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-ghost btn-icon task-item__action-btn"
                    onClick={() => startEditing(task)}
                    title="Edit task"
                    aria-label={`Edit "${task.title}"`}
                  >
                    <Pencil size={14} />
                  </button>

                  <button
                    type="button"
                    className="btn btn-ghost btn-icon task-item__action-btn task-item__delete-btn"
                    onClick={() => onDeleteTask(task.id)}
                    title="Delete task"
                    aria-label={`Delete "${task.title}"`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
