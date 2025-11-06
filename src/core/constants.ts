/**
 * Application constants
 */

export const APP_VERSION = '1.0.0';
export const APP_NAME = 'Movie Ranking Game';

// ELO System
export const DEFAULT_ELO = 1500;
export const DEFAULT_K_FACTOR = 32;
export const MIN_ELO = 100;
export const MAX_ELO = 3000;

// LocalStorage keys
export const STORAGE_KEY = 'movie-ranking-game';
export const BACKUP_KEY = 'movie-ranking-game-backup';

// UI Constants
export const MOBILE_BREAKPOINT = 768;
export const COMPARISON_ANIMATION_DURATION = 300;

// Rating scale
export const MIN_RATING = 1;
export const MAX_RATING = 10;

// External links templates
export const EXTERNAL_LINKS = {
  rottenTomatoes: (title: string) =>
    `https://www.rottentomatoes.com/search?search=${encodeURIComponent(title)}`,
  imdb: (title: string, year: number) =>
    `https://www.imdb.com/find?q=${encodeURIComponent(title)}+${year}`,
  wikipedia: (title: string) =>
    `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
  letterboxd: (id: string) =>
    `https://letterboxd.com/film/${id}/`,
  tmdb: (id: string) =>
    `https://www.themoviedb.org/movie/${id}`,
};

// CSV Templates
export const CSV_TEMPLATE_HEADERS = [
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

export const CSV_TEMPLATE_SAMPLE = [
  ['The Shawshank Redemption', '1994', '10', '9', '91', '98', '9.3', 'the-shawshank-redemption', '278', 'false'],
  ['The Godfather', '1972', '9', '10', '97', '98', '9.2', 'the-godfather', '238', 'false'],
  ['The Dark Knight', '2008', '9', '8', '94', '94', '9.0', 'the-dark-knight', '155', 'false'],
];
