/**
 * Helper utility functions
 */

import type { Movie, FilterOptions, SortOptions } from '../types';

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Format a date for display
 */
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a date and time for display
 */
export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Get the decade from a year
 */
export function getDecade(year: number): number {
  return Math.floor(year / 10) * 10;
}

/**
 * Filter movies based on filter options
 */
export function filterMovies(movies: Movie[], filters: FilterOptions): Movie[] {
  return movies.filter((movie) => {
    // Year range filter
    if (filters.yearRange) {
      if (movie.year < filters.yearRange.min || movie.year > filters.yearRange.max) {
        return false;
      }
    }

    // Decade filter
    if (filters.decade !== undefined) {
      if (getDecade(movie.year) !== filters.decade) {
        return false;
      }
    }

    // Watchlist filter
    if (filters.onWatchlistOnly && !movie.onWatchlist) {
      return false;
    }

    // Has ratings filter
    if (filters.hasRatings && !movie.amyRating && !movie.adamRating) {
      return false;
    }

    // Search query
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      if (!movie.title.toLowerCase().includes(query)) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Sort movies based on sort options
 */
export function sortMovies(movies: Movie[], sort: SortOptions): Movie[] {
  const sorted = [...movies];

  sorted.sort((a, b) => {
    let aVal: number | string;
    let bVal: number | string;

    switch (sort.field) {
      case 'title':
        aVal = a.title.toLowerCase();
        bVal = b.title.toLowerCase();
        break;
      case 'year':
        aVal = a.year;
        bVal = b.year;
        break;
      case 'amyElo':
        aVal = a.amyElo;
        bVal = b.amyElo;
        break;
      case 'adamElo':
        aVal = a.adamElo;
        bVal = b.adamElo;
        break;
      case 'overallElo':
        aVal = a.overallElo;
        bVal = b.overallElo;
        break;
      case 'dateAdded':
        aVal = new Date(a.dateAdded).getTime();
        bVal = new Date(b.dateAdded).getTime();
        break;
      default:
        return 0;
    }

    if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
    return 0;
  });

  return sorted;
}

/**
 * Get all unique decades from a list of movies
 */
export function getUniqueDecades(movies: Movie[]): number[] {
  const decades = new Set<number>();
  movies.forEach((movie) => {
    decades.add(getDecade(movie.year));
  });
  return Array.from(decades).sort((a, b) => b - a);
}

/**
 * Debounce a function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

/**
 * Clamp a number between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Shuffle an array (Fisher-Yates algorithm)
 */
export function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Get a random item from an array
 */
export function randomItem<T>(array: T[]): T | undefined {
  if (array.length === 0) return undefined;
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Get two random, different items from an array
 */
export function randomPair<T>(array: T[]): [T, T] | null {
  if (array.length < 2) return null;

  const shuffled = shuffle(array);
  return [shuffled[0], shuffled[1]];
}
