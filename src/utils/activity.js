import { getLocalDateKey, parseDateKey } from './date';

/**
 * Activity record shape per dateKey (YYYY-MM-DD):
 * {
 *   dateKey: string,
 *   focusMinutes: number,
 *   focusSessions: number,
 *   completedTasks: number,
 *   sessionIds: string[],
 *   taskIds: string[]
 * }
 */

function emptyDayRecord(dateKey) {
  return {
    dateKey,
    focusMinutes: 0,
    focusSessions: 0,
    completedTasks: 0,
    sessionIds: [],
    taskIds: []
  };
}

/**
 * Reconciles stored activity map with existing v1 sessions and completed tasks
 * without duplicating any previously recorded event IDs.
 */
export function reconcileActivityLog(storedMap, sessions = [], tasks = []) {
  const map = {};

  if (storedMap && typeof storedMap === 'object') {
    Object.entries(storedMap).forEach(([key, rec]) => {
      if (!rec || typeof rec !== 'object') return;
      map[key] = {
        dateKey: key,
        focusMinutes: Number(rec.focusMinutes) || 0,
        focusSessions: Number(rec.focusSessions) || 0,
        completedTasks: Number(rec.completedTasks) || 0,
        sessionIds: Array.isArray(rec.sessionIds) ? [...rec.sessionIds] : [],
        taskIds: Array.isArray(rec.taskIds) ? [...rec.taskIds] : []
      };
    });
  }

  sessions.forEach((session) => {
    if (!session || session.mode !== 'focus' || !session.dateKey) return;
    const key = session.dateKey;
    const rec = map[key] || emptyDayRecord(key);
    if (!rec.sessionIds.includes(session.id)) {
      rec.sessionIds.push(session.id);
      rec.focusSessions += 1;
      rec.focusMinutes += Number(session.durationMinutes) || 0;
      map[key] = rec;
    }
  });

  tasks.forEach((task) => {
    if (!task || !task.completed) return;
    const key = task.completedAt
      ? getLocalDateKey(new Date(task.completedAt))
      : task.dateKey || getLocalDateKey();
    const rec = map[key] || emptyDayRecord(key);
    if (!rec.taskIds.includes(task.id)) {
      rec.taskIds.push(task.id);
      rec.completedTasks += 1;
      map[key] = rec;
    }
  });

  return map;
}

export function recordFocusSessionActivity(activityMap, session) {
  if (!session || session.mode !== 'focus' || !session.dateKey) {
    return activityMap;
  }
  const key = session.dateKey;
  const existing = activityMap[key] || emptyDayRecord(key);
  if (existing.sessionIds.includes(session.id)) {
    return activityMap;
  }

  return {
    ...activityMap,
    [key]: {
      ...existing,
      focusSessions: existing.focusSessions + 1,
      focusMinutes: existing.focusMinutes + (Number(session.durationMinutes) || 0),
      sessionIds: [...existing.sessionIds, session.id]
    }
  };
}

export function recordTaskToggleActivity(activityMap, task, nextCompleted, completedAtMs) {
  if (!task) return activityMap;

  if (nextCompleted) {
    const key = getLocalDateKey(new Date(completedAtMs || Date.now()));
    const existing = activityMap[key] || emptyDayRecord(key);
    if (existing.taskIds.includes(task.id)) {
      return activityMap;
    }
    return {
      ...activityMap,
      [key]: {
        ...existing,
        completedTasks: existing.completedTasks + 1,
        taskIds: [...existing.taskIds, task.id]
      }
    };
  }

  // If unchecking a previously completed task, remove its event so toggling never inflates counts
  const prevKey = task.completedAt
    ? getLocalDateKey(new Date(task.completedAt))
    : null;
  if (!prevKey || !activityMap[prevKey]) return activityMap;
  const existing = activityMap[prevKey];
  if (!existing.taskIds.includes(task.id)) return activityMap;

  const nextTaskIds = existing.taskIds.filter((id) => id !== task.id);
  return {
    ...activityMap,
    [prevKey]: {
      ...existing,
      completedTasks: Math.max(0, existing.completedTasks - 1),
      taskIds: nextTaskIds
    }
  };
}

/**
 * Intensity levels (0–5):
 * Level 0: No activity
 * Level 1: 1–24 focus minutes (or >=1 completed task)
 * Level 2: 25–49 focus minutes
 * Level 3: 50–99 focus minutes
 * Level 4: 100–149 focus minutes
 * Level 5: 150+ focus minutes
 */
export function getActivityLevel(record) {
  if (!record) return 0;
  const mins = Number(record.focusMinutes) || 0;
  const tasks = Number(record.completedTasks) || 0;
  if (mins >= 150) return 5;
  if (mins >= 100) return 4;
  if (mins >= 50) return 3;
  if (mins >= 25) return 2;
  if (mins >= 1 || tasks >= 1) return 1;
  return 0;
}

export function isDayActive(record) {
  if (!record) return false;
  return (
    (Number(record.focusMinutes) || 0) > 0 ||
    (Number(record.focusSessions) || 0) > 0 ||
    (Number(record.completedTasks) || 0) > 0
  );
}

/**
 * Builds GitHub-style calendar weeks (Sunday -> Saturday columns) covering
 * the last `months` months up through `referenceDate`.
 */
export function buildHeatmapGrid(activityMap, months = 12, referenceDate = new Date()) {
  const end = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  const start = new Date(end);
  start.setMonth(start.getMonth() - months);
  start.setDate(start.getDate() + 1);

  // Align grid start to Sunday of that week
  const gridStart = new Date(start);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());

  // Align grid end to Saturday of end's week
  const gridEnd = new Date(end);
  gridEnd.setDate(gridEnd.getDate() + (6 - gridEnd.getDay()));

  const weeks = [];
  const monthLabels = [];
  let cursor = new Date(gridStart);
  let weekIndex = 0;
  let lastMonth = -1;

  while (cursor <= gridEnd) {
    const days = [];
    for (let dow = 0; dow < 7; dow += 1) {
      const dateObj = new Date(cursor);
      const dateKey = getLocalDateKey(dateObj);
      const isFuture = dateObj > end;
      const isBeforeRange = dateObj < start;
      const record = activityMap[dateKey] || null;
      const focusMinutes = record ? Number(record.focusMinutes) || 0 : 0;
      const focusSessions = record ? Number(record.focusSessions) || 0 : 0;
      const completedTasks = record ? Number(record.completedTasks) || 0 : 0;

      if (dow === 0 && !isFuture) {
        const m = dateObj.getMonth();
        if (m !== lastMonth) {
          monthLabels.push({
            weekIndex,
            label: new Intl.DateTimeFormat('en-US', { month: 'short' }).format(dateObj)
          });
          lastMonth = m;
        }
      }

      days.push({
        dateKey,
        dateObj,
        formattedDate: new Intl.DateTimeFormat('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }).format(dateObj),
        isFuture,
        isBeforeRange,
        focusMinutes,
        focusSessions,
        completedTasks,
        level: isFuture || isBeforeRange ? -1 : getActivityLevel(record)
      });

      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push({ weekIndex, days });
    weekIndex += 1;
  }

  return { weeks, monthLabels, startDate: start, endDate: end };
}

export function computeActivitySummary(activityMap, referenceDate = new Date()) {
  const activeRecords = Object.values(activityMap).filter(isDayActive);
  const totalActiveDays = activeRecords.length;
  const totalFocusMinutes = activeRecords.reduce(
    (sum, r) => sum + (Number(r.focusMinutes) || 0),
    0
  );
  const totalFocusSessions = activeRecords.reduce(
    (sum, r) => sum + (Number(r.focusSessions) || 0),
    0
  );
  const totalCompletedTasks = activeRecords.reduce(
    (sum, r) => sum + (Number(r.completedTasks) || 0),
    0
  );

  // Current streak (anchored at today or yesterday)
  const todayKey = getLocalDateKey(referenceDate);
  const yesterday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - 1
  );
  const yesterdayKey = getLocalDateKey(yesterday);

  let currentStreak = 0;
  let cursor = null;
  if (isDayActive(activityMap[todayKey])) {
    cursor = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate()
    );
  } else if (isDayActive(activityMap[yesterdayKey])) {
    cursor = yesterday;
  }

  while (cursor) {
    const key = getLocalDateKey(cursor);
    if (isDayActive(activityMap[key])) {
      currentStreak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  // Longest streak across all recorded active days
  const sortedActiveKeys = activeRecords
    .map((r) => r.dateKey)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  let longestStreak = 0;
  let running = 0;
  let prevDate = null;

  sortedActiveKeys.forEach((key) => {
    const current = parseDateKey(key);
    if (prevDate) {
      const diffDays = Math.round(
        (current.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays === 1) {
        running += 1;
      } else {
        running = 1;
      }
    } else {
      running = 1;
    }
    if (running > longestStreak) longestStreak = running;
    prevDate = current;
  });

  const dailyAverageMinutes =
    totalActiveDays > 0 ? Math.round(totalFocusMinutes / totalActiveDays) : 0;

  return {
    totalActiveDays,
    currentStreak,
    longestStreak,
    totalFocusMinutes,
    totalFocusSessions,
    totalCompletedTasks,
    dailyAverageMinutes
  };
}
