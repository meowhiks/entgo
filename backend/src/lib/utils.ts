// Utility Functions

import { randomBytes } from "crypto";

/**
 * Generate a unique identifier (similar to cuid)
 */
export function generateId(): string {
  const timestamp = Date.now().toString(36);
  const random = randomBytes(8).toString("hex");
  return `${timestamp}${random}`;
}

/**
 * Hash a string to a number (for seeded randomization)
 */
export function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

/**
 * Seeded random number generator
 * Returns a function that generates random numbers between 0 and 1
 */
export function createSeededRandom(seed: string): () => number {
  let currentSeed = hashString(seed);

  return () => {
    currentSeed = (currentSeed * 1103515245 + 12345) & 0x7fffffff;
    return currentSeed / 0x7fffffff;
  };
}

/**
 * Shuffle an array with a seed for reproducible randomization
 */
export function shuffleWithSeed<T>(array: T[], seed: string): T[] {
  const result = [...array];
  const random = createSeededRandom(seed);

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

/**
 * Shuffle an array randomly (non-seeded)
 */
export function shuffle<T>(array: T[]): T[] {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

/**
 * Pick random items from an array
 */
export function pickRandom<T>(array: T[], count: number): T[] {
  const shuffled = shuffle(array);
  return shuffled.slice(0, count);
}

/**
 * Pick random items from an array with seed
 */
export function pickRandomWithSeed<T>(array: T[], count: number, seed: string): T[] {
  const shuffled = shuffleWithSeed(array, seed);
  return shuffled.slice(0, count);
}

/**
 * Generate a random variant number (1-20)
 */
export function generateVariantNumber(maxVariants: number = 20): number {
  return Math.floor(Math.random() * maxVariants) + 1;
}

/**
 * Format time in seconds to minutes:seconds string
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Format time in seconds to hours:minutes:seconds string
 */
export function formatTimeHMS(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Calculate percentage
 */
export function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}

/**
 * Get streak level based on current streak
 */
export function getStreakLevel(currentStreak: number): {
  name: string;
  icon: string;
} {
  if (currentStreak >= 15) return { name: "Gold", icon: "🥇" };
  if (currentStreak >= 7) return { name: "Silver", icon: "🥈" };
  if (currentStreak >= 3) return { name: "Bronze", icon: "🥉" };
  return { name: "Новичок", icon: "🌱" };
}

/**
 * Check if two dates are the same day
 */
export function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

/**
 * Get start of day for a date
 */
export function getStartOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Get end of day for a date
 */
export function getEndOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Check if a date is yesterday
 */
export function isYesterday(date: Date): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return isSameDay(date, yesterday);
}

/**
 * Check if a date is today
 */
export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

/**
 * Add days to a date
 */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Parse JSON safely
 */
export function parseJSON<T>(json: string | null | undefined, defaultValue: T): T {
  if (!json) return defaultValue;
  try {
    return JSON.parse(json) as T;
  } catch {
    return defaultValue;
  }
}

/**
 * Stringify JSON safely
 */
export function stringifyJSON(value: unknown): string {
  try {
    return JSON.stringify(value);
  } catch {
    return "{}";
  }
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}

/**
 * Generate watermark ID for anti-leak
 */
export function generateWatermarkId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${random}`.toUpperCase();
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Group array items by key
 */
export function groupBy<T, K extends string | number>(
  array: T[],
  keyFn: (item: T) => K
): Record<K, T[]> {
  return array.reduce((result, item) => {
    const key = keyFn(item);
    if (!result[key]) {
      result[key] = [];
    }
    result[key].push(item);
    return result;
  }, {} as Record<K, T[]>);
}

/**
 * Check if VIP is active
 */
export function isVipActive(user: { isVip: boolean; vipExpiresAt: Date | null }): boolean {
  if (!user.isVip) return false;
  if (!user.vipExpiresAt) return false;
  return new Date(user.vipExpiresAt) > new Date();
}

/**
 * Get question type display name
 */
export function getQuestionTypeName(type: string): string {
  const names: Record<string, string> = {
    single: "Один правильный ответ",
    multiple: "Несколько правильных ответов",
    matching: "Соответствие",
    context_image: "Контекстное (изображение)",
    context_document: "Контекстное (документ)",
    reading: "Грамотность чтения",
  };
  return names[type] || type;
}

/**
 * Sort array by multiple keys
 */
export function sortBy<T>(
  array: T[],
  ...keys: ((item: T) => number | string)[]
): T[] {
  return [...array].sort((a, b) => {
    for (const keyFn of keys) {
      const aVal = keyFn(a);
      const bVal = keyFn(b);
      if (aVal < bVal) return -1;
      if (aVal > bVal) return 1;
    }
    return 0;
  });
}
