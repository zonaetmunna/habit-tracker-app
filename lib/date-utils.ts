/**
 * Date utility functions for habit tracking
 */

/**
 * Format a date as YYYY-MM-DD
 */
export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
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
 * Calculate a streak count from habit logs
 */
export const getStreakCount = (logs: { date: string; completed: boolean }[]): number => {
  if (!logs.length) return 0;

  // Sort logs by date in descending order (newest first)
  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // Start counting streak from most recent completed log
  let streak = 0;
  const currentDate = new Date();
  let expectedDate = new Date(currentDate);

  // Find the most recent completed log
  const mostRecentCompletedLog = sortedLogs.find((log) => log.completed);

  if (!mostRecentCompletedLog) return 0;

  // Start with the date of the most recent completed log
  expectedDate = new Date(mostRecentCompletedLog.date);
  streak = 1;

  // Loop through the rest of the logs to count consecutive completed days
  for (let i = 1; i < sortedLogs.length; i++) {
    const log = sortedLogs[i];

    // Move expected date back one day
    expectedDate.setDate(expectedDate.getDate() - 1);
    const expectedDateString = formatDate(expectedDate);

    // If this log is for the expected date and is completed, increment streak
    if (log.date === expectedDateString && log.completed) {
      streak++;
    } else {
      // Streak is broken
      break;
    }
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
