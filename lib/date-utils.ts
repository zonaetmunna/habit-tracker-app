/**
 * Date utility functions for habit tracking
 */

/**
 * Format a date as YYYY-MM-DD
 */
export const formatDate = (date: Date): string => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

/**
 * Parse a YYYY-MM-DD string as a local date (new Date('YYYY-MM-DD') would be UTC midnight)
 */
export const parseDate = (date: string): Date => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/**
 * Get the current date as YYYY-MM-DD
 */
export const getCurrentDate = (): string => {
  return formatDate(new Date());
};

/**
 * Get an array of dates for the past week (including today)
 */
export const getPastWeekDates = (): string[] => {
  const dates: string[] = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    dates.push(formatDate(date));
  }

  return dates;
};

/**
 * Get the day of the week abbreviation (Mon, Tue, etc.) for a date
 */
export const getDayOfWeek = (date: Date): string => {
  return date.toLocaleDateString('en-US', { weekday: 'short' }).substring(0, 3);
};

/**
 * Get the current day of the week as a three-letter abbreviation
 */
export const getCurrentDayOfWeek = (): string => {
  return getDayOfWeek(new Date());
};

/**
 * Check if a habit is scheduled for today based on its frequency
 */
export const isHabitScheduledForToday = (frequency: string[]): boolean => {
  const today = getCurrentDayOfWeek();
  return frequency.includes(today);
};

/**
 * Check if a habit is scheduled for a specific date
 */
export const isHabitScheduledForDate = (frequency: string[], date: Date): boolean => {
  const dayOfWeek = getDayOfWeek(date);
  return frequency.includes(dayOfWeek);
};

/**
 * Count consecutive completed days, ending at the most recent completed log
 */
export const getStreakCount = (logs: { date: string; completed: boolean }[]): number => {
  const completedDates = new Set(logs.filter((log) => log.completed).map((log) => log.date));
  if (completedDates.size === 0) return 0;

  const mostRecent = [...completedDates].sort().at(-1)!;
  const expectedDate = parseDate(mostRecent);
  let streak = 0;

  while (completedDates.has(formatDate(expectedDate))) {
    streak++;
    expectedDate.setDate(expectedDate.getDate() - 1);
  }

  return streak;
};

/**
 * Convert a time string (HH:MM:SS) to a Date object
 */
export const timeStringToDate = (timeString: string): Date => {
  const [hours, minutes, seconds] = timeString.split(':').map(Number);
  const date = new Date();
  date.setHours(hours || 0, minutes || 0, seconds || 0, 0);
  return date;
};

/**
 * Format a time string from a Date object (HH:MM)
 */
export const formatTimeString = (date: Date): string => {
  return date.toTimeString().substring(0, 5);
};

/**
 * Check if a date is today
 */
export const isToday = (date: string): boolean => {
  return date === getCurrentDate();
};

/**
 * Generate an array of the next 7 days including today
 */
export const getNextWeekDates = (): { date: string; dayName: string }[] => {
  const result = [];
  const today = new Date();

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    result.push({
      date: formatDate(date),
      dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
    });
  }

  return result;
};
