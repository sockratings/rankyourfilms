/**
 * Core data types for the Movie Ranking Game
 */

export type Player = 'amy' | 'adam';

export interface Movie {
  id: string;
  title: string;
  year: number;
  amyElo: number;
  adamElo: number;
  overallElo: number;
  amyRating: number | null;
  adamRating: number | null;
  rtCritic: number | null;
  rtAudience: number | null;
  imdbRating: number | null;
  letterboxdId?: string;
  tmdbId?: string;
  poster?: string;
  onWatchlist: boolean;
  dateAdded: string;
  lastModified: string;
}

export interface Comparison {
  id: string;
  timestamp: string;
  player: Player;
  winnerId: string;
  loserId: string;
  winnerEloChange: number;
  loserEloChange: number;
}

export interface AppSettings {
  kFactor: number;
  theme: 'light' | 'dark' | 'auto';
  lastBackup?: string;
}

export interface AppState {
  movies: Movie[];
  comparisons: Comparison[];
  currentPlayer: Player;
  settings: AppSettings;
  version: string;
}

export interface DataSource {
  load(): Promise<AppState | null>;
  save(state: AppState): Promise<void>;
  export?(): Promise<string>;
  import?(data: string): Promise<Partial<AppState>>;
}

export interface EloCalculation {
  winnerNewElo: number;
  loserNewElo: number;
  winnerChange: number;
  loserChange: number;
}

export interface MovieFormData {
  title: string;
  year: number;
  amyRating?: number;
  adamRating?: number;
  rtCritic?: number;
  rtAudience?: number;
  imdbRating?: number;
  letterboxdId?: string;
  tmdbId?: string;
  poster?: string;
  onWatchlist?: boolean;
}

export interface FilterOptions {
  yearRange?: { min: number; max: number };
  decade?: number;
  onWatchlistOnly?: boolean;
  hasRatings?: boolean;
  searchQuery?: string;
}

export interface SortOptions {
  field: 'overallElo' | 'amyElo' | 'adamElo' | 'year' | 'title' | 'dateAdded';
  direction: 'asc' | 'desc';
}

// CSV Import/Export types
export interface CSVMovieRow {
  Title: string;
  Year: string;
  'Amy Rating'?: string;
  'Adam Rating'?: string;
  'RT Critic'?: string;
  'RT Audience'?: string;
  'IMDB Rating'?: string;
  'Letterboxd ID'?: string;
  'TMDB ID'?: string;
  'On Watchlist'?: string;
}

export interface ExtensionState {
  isInstalled: boolean;
  canSync: boolean;
  syncStatus: 'unavailable' | 'idle' | 'syncing' | 'error';
  lastSync?: string;
}
