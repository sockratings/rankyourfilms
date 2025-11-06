/**
 * CSV import/export utilities
 */

import Papa from 'papaparse';
import type { Movie, CSVMovieRow, MovieFormData } from '../types';
import { DEFAULT_ELO } from '../core/constants';
import { generateId } from './helpers';
import { ratingToElo, calculateOverallElo } from '../core/elo';

/**
 * Export movies to CSV format
 */
export function exportToCSV(movies: Movie[]): string {
  const headers = [
    'Title',
    'Year',
    'Amy Rating',
    'Adam Rating',
    'Amy ELO',
    'Adam ELO',
    'Overall ELO',
    'RT Critic',
    'RT Audience',
    'IMDB Rating',
    'Letterboxd ID',
    'TMDB ID',
    'On Watchlist',
    'Date Added',
  ];

  const rows = movies.map((movie) => [
    movie.title,
    movie.year.toString(),
    movie.amyRating?.toString() || '',
    movie.adamRating?.toString() || '',
    movie.amyElo.toString(),
    movie.adamElo.toString(),
    movie.overallElo.toString(),
    movie.rtCritic?.toString() || '',
    movie.rtAudience?.toString() || '',
    movie.imdbRating?.toString() || '',
    movie.letterboxdId || '',
    movie.tmdbId || '',
    movie.onWatchlist ? 'true' : 'false',
    movie.dateAdded,
  ]);

  const csv = Papa.unparse({
    fields: headers,
    data: rows,
  });

  return csv;
}

/**
 * Import movies from CSV format
 */
export function importFromCSV(csvContent: string): MovieFormData[] {
  const parsed = Papa.parse<CSVMovieRow>(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });

  if (parsed.errors.length > 0) {
    console.error('CSV parsing errors:', parsed.errors);
  }

  const movies: MovieFormData[] = parsed.data
    .filter((row) => row.Title && row.Year)
    .map((row) => {
      const amyRating = parseNumber(row['Amy Rating']);
      const adamRating = parseNumber(row['Adam Rating']);

      return {
        title: row.Title.trim(),
        year: parseInt(row.Year, 10),
        amyRating: amyRating,
        adamRating: adamRating,
        rtCritic: parseNumber(row['RT Critic']),
        rtAudience: parseNumber(row['RT Audience']),
        imdbRating: parseNumber(row['IMDB Rating']),
        letterboxdId: row['Letterboxd ID']?.trim() || undefined,
        tmdbId: row['TMDB ID']?.trim() || undefined,
        onWatchlist: row['On Watchlist']?.toLowerCase() === 'true',
      };
    });

  return movies;
}

/**
 * Convert MovieFormData to Movie with ELO calculations
 */
export function movieFormDataToMovie(data: MovieFormData): Movie {
  const now = new Date().toISOString();

  // Calculate initial ELO based on ratings or use default
  let amyElo = DEFAULT_ELO;
  let adamElo = DEFAULT_ELO;

  if (data.amyRating) {
    amyElo = ratingToElo(data.amyRating);
  }

  if (data.adamRating) {
    adamElo = ratingToElo(data.adamRating);
  }

  const overallElo = calculateOverallElo(amyElo, adamElo);

  return {
    id: generateId(),
    title: data.title,
    year: data.year,
    amyElo,
    adamElo,
    overallElo,
    amyRating: data.amyRating ?? null,
    adamRating: data.adamRating ?? null,
    rtCritic: data.rtCritic ?? null,
    rtAudience: data.rtAudience ?? null,
    imdbRating: data.imdbRating ?? null,
    letterboxdId: data.letterboxdId,
    tmdbId: data.tmdbId,
    poster: data.poster,
    onWatchlist: data.onWatchlist ?? false,
    dateAdded: now,
    lastModified: now,
  };
}

/**
 * Download a string as a file
 */
export function downloadFile(content: string, filename: string, mimeType: string = 'text/csv') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generate a CSV template for importing movies
 */
export function generateCSVTemplate(): string {
  const headers = [
    'Title',
    'Year',
    'Amy Rating',
    'Adam Rating',
    'RT Critic',
    'RT Audience',
    'IMDB Rating',
    'Letterboxd ID',
    'TMDB ID',
    'On Watchlist',
  ];

  const sampleRows = [
    ['The Shawshank Redemption', '1994', '10', '9', '91', '98', '9.3', 'the-shawshank-redemption', '278', 'false'],
    ['The Godfather', '1972', '9', '10', '97', '98', '9.2', 'the-godfather', '238', 'false'],
    ['The Dark Knight', '2008', '9', '8', '94', '94', '9.0', 'the-dark-knight', '155', 'false'],
  ];

  const csv = Papa.unparse({
    fields: headers,
    data: sampleRows,
  });

  return csv;
}

/**
 * Parse a string to a number or undefined
 */
function parseNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const num = parseFloat(value);
  return isNaN(num) ? undefined : num;
}

/**
 * Read a file as text
 */
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        resolve(e.target.result as string);
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
