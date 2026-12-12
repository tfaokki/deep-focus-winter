import { getLastNDays, getLocalDateKey, parseDateKey } from './date';

export function getFocusSessions(sessions) {
  return sessions.filter((s) => s.mode === 'focus');
}

export function getTodayStats(sessions, tasks, todayKey = getLocalDateKey()) {
  const focusSessionsToday = getFocusSessions(sessions).filter(
    (s) => s.dateKey === todayKey
  );

  const completedSessions = focusSessionsToday.length;
  const totalFocusMinutes = focusSessionsToday.reduce(
    (sum, s) => sum + (Number(s.durationMinutes) || 0),
    0
  );

  const completedTasksToday = tasks.filter(
    (task) =>
      task.completed &&
      (task.completedAt ? getLocalDateKey(new Date(task.completedAt)) === todayKey : true)
  ).length;

  const totalCompletedTasks = tasks.filter((task) => task.completed).length;
  const remainingTasks = tasks.filter((task) => !task.completed).length;

  return {
    completedSessions,
    totalFocusMinutes,
    completedTasksToday,
    totalCompletedTasks,
    remainingTasks,
    todaySessionsList: [...focusSessionsToday].sort(
      (a, b) => (b.completedAt || 0) - (a.completedAt || 0)
    )
  };
}

export function computeStatistics(sessions, referenceDate = new Date()) {
  const focusSessions = getFocusSessions(sessions);
  const totalSessions = focusSessions.length;
  const totalMinutes = focusSessions.reduce(
    (sum, s) => sum + (Number(s.durationMinutes) || 0),
    0
  );
  const totalHours = Number((totalMinutes / 60).toFixed(1));

  // Aggregate by dateKey
  const byDate = new Map();
  focusSessions.forEach((session) => {
    const key = session.dateKey;
    if (!key) return;
    const prev = byDate.get(key) || { dateKey: key, sessions: 0, minutes: 0 };
    prev.sessions += 1;
    prev.minutes += Number(session.durationMinutes) || 0;
    byDate.set(key, prev);
  });

  // Weekly history (last 7 days)
  const last7 = getLastNDays(7, referenceDate);
  const weeklyHistory = last7.map((day) => {
    const record = byDate.get(day.dateKey);
    return {
      dateKey: day.dateKey,
      day: day.weekday,
      shortDate: day.shortDate,
      fullLabel: day.fullLabel,
      minutes: record ? record.minutes : 0,
      sessions: record ? record.sessions : 0
    };
  });

  // Daily activity (last 14 days)
  const last14 = getLastNDays(14, referenceDate);
  const dailyActivity = last14.map((day) => {
    const record = byDate.get(day.dateKey);
    return {
      dateKey: day.dateKey,
      weekday: day.weekday,
      shortDate: day.shortDate,
      fullLabel: day.fullLabel,
      minutes: record ? record.minutes : 0,
      sessions: record ? record.sessions : 0
    };
  });

  // Most productive day
  let mostProductiveDay = null;
  for (const record of byDate.values()) {
    if (
      !mostProductiveDay ||
      record.minutes > mostProductiveDay.minutes ||
      (record.minutes === mostProductiveDay.minutes &&
        record.sessions > mostProductiveDay.sessions)
    ) {
      const date = parseDateKey(record.dateKey);
      mostProductiveDay = {
        ...record,
        label: new Intl.DateTimeFormat('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        }).format(date)
      };
    }
  }

  // Current study streak (consecutive calendar days with >= 1 focus session,
  // anchored at today if studied today, or yesterday if studied yesterday)
  const todayKey = getLocalDateKey(referenceDate);
  const yesterday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - 1
  );
  const yesterdayKey = getLocalDateKey(yesterday);

  let currentStreak = 0;
  let cursorDate = null;

  if (byDate.has(todayKey)) {
    cursorDate = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate()
    );
  } else if (byDate.has(yesterdayKey)) {
    cursorDate = yesterday;
  }

  while (cursorDate) {
    const key = getLocalDateKey(cursorDate);
    if (byDate.has(key)) {
      currentStreak += 1;
      cursorDate = new Date(
        cursorDate.getFullYear(),
        cursorDate.getMonth(),
        cursorDate.getDate() - 1
      );
    } else {
      break;
    }
  }

  // Average daily minutes across active days
  const activeDaysCount = byDate.size;
  const averageMinutesPerActiveDay =
    activeDaysCount > 0 ? Math.round(totalMinutes / activeDaysCount) : 0;

  return {
    totalSessions,
    totalMinutes,
    totalHours,
    weeklyHistory,
    dailyActivity,
    mostProductiveDay,
    currentStreak,
    activeDaysCount,
    averageMinutesPerActiveDay
  };
}
