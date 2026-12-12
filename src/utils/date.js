export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatFullDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}

export function formatSidebarDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }).format(date);
}

export function formatShortDate(dateKey) {
  const date = parseDateKey(dateKey);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric'
  }).format(date);
}

export function formatTimeOfDay(timestamp) {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(timestamp));
}

export function getDaysUntilNewYear(date = new Date()) {
  const currentDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  if (currentDay.getMonth() === 0 && currentDay.getDate() === 1) {
    return 0;
  }
  const nextNewYear = new Date(date.getFullYear() + 1, 0, 1);
  const diffMs = nextNewYear.getTime() - currentDay.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getLastNDays(count = 7, referenceDate = new Date()) {
  const days = [];
  const base = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    days.push({
      dateKey: getLocalDateKey(d),
      weekday: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d),
      shortDate: new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric'
      }).format(d),
      fullLabel: new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      }).format(d)
    });
  }

  return days;
}

export function formatTimerMs(ms) {
  const safeMs = Math.max(0, ms);
  const totalSeconds = Math.ceil(safeMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatMinutesCompact(minutes) {
  const safe = Math.max(0, Math.round(minutes));
  if (safe < 60) {
    return `${safe}m`;
  }
  const hrs = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`;
}
