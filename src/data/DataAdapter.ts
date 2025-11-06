/**
 * DataAdapter - Main data abstraction layer
 * Coordinates between different data sources
 * Phase 1: Uses LocalStorage only
 * Future phases: Can integrate extension storage, GitHub Gist sync, etc.
 */

import type { AppState, DataSource, Movie, Comparison, Player } from '../types';
import { LocalStorageSource } from './sources/LocalStorageSource';
import { calculateOverallElo } from '../core/elo';

export class DataAdapter {
  private primarySource: DataSource;
  private state: AppState;
  private saveDebounceTimer: NodeJS.Timeout | null = null;
  private readonly SAVE_DEBOUNCE_MS = 500;

  constructor(primarySource?: DataSource) {
    this.primarySource = primarySource || new LocalStorageSource();
    this.state = LocalStorageSource.getInitialState();
  }

  /**
   * Initialize the data adapter and load state
   */
  async initialize(): Promise<AppState> {
    const loadedState = await this.primarySource.load();

    if (loadedState) {
      this.state = loadedState;
    } else {
      this.state = LocalStorageSource.getInitialState();
      await this.save();
    }

    return this.state;
  }

  /**
   * Get current state
   */
  getState(): AppState {
    return this.state;
  }

  /**
   * Get all movies
   */
  getMovies(): Movie[] {
    return this.state.movies;
  }

  /**
   * Get a single movie by ID
   */
  getMovie(id: string): Movie | undefined {
    return this.state.movies.find((m) => m.id === id);
  }

  /**
   * Add a new movie
   */
  async addMovie(movie: Movie): Promise<void> {
    this.state.movies.push(movie);
    await this.saveDebounced();
  }

  /**
   * Add multiple movies
   */
  async addMovies(movies: Movie[]): Promise<void> {
    this.state.movies.push(...movies);
    await this.save();
  }

  /**
   * Update a movie
   */
  async updateMovie(id: string, updates: Partial<Movie>): Promise<void> {
    const index = this.state.movies.findIndex((m) => m.id === id);

    if (index === -1) {
      throw new Error(`Movie with id ${id} not found`);
    }

    this.state.movies[index] = {
      ...this.state.movies[index],
      ...updates,
      lastModified: new Date().toISOString(),
    };

    // Recalculate overall ELO if individual ELOs changed
    if (updates.amyElo !== undefined || updates.adamElo !== undefined) {
      this.state.movies[index].overallElo = calculateOverallElo(
        this.state.movies[index].amyElo,
        this.state.movies[index].adamElo
      );
    }

    await this.saveDebounced();
  }

  /**
   * Delete a movie
   */
  async deleteMovie(id: string): Promise<void> {
    const index = this.state.movies.findIndex((m) => m.id === id);

    if (index === -1) {
      throw new Error(`Movie with id ${id} not found`);
    }

    this.state.movies.splice(index, 1);

    // Remove associated comparisons
    this.state.comparisons = this.state.comparisons.filter(
      (c) => c.winnerId !== id && c.loserId !== id
    );

    await this.save();
  }

  /**
   * Add a comparison
   */
  async addComparison(comparison: Comparison): Promise<void> {
    this.state.comparisons.push(comparison);
    await this.saveDebounced();
  }

  /**
   * Get all comparisons
   */
  getComparisons(): Comparison[] {
    return this.state.comparisons;
  }

  /**
   * Get comparisons for a specific player
   */
  getComparisonsByPlayer(player: Player): Comparison[] {
    return this.state.comparisons.filter((c) => c.player === player);
  }

  /**
   * Undo the last comparison
   */
  async undoLastComparison(): Promise<Comparison | null> {
    const player = this.state.currentPlayer;
    const playerComparisons = this.getComparisonsByPlayer(player);

    if (playerComparisons.length === 0) {
      return null;
    }

    const lastComparison = playerComparisons[playerComparisons.length - 1];

    // Revert the ELO changes
    const winner = this.getMovie(lastComparison.winnerId);
    const loser = this.getMovie(lastComparison.loserId);

    if (winner && loser) {
      const eloField = player === 'amy' ? 'amyElo' : 'adamElo';

      await this.updateMovie(lastComparison.winnerId, {
        [eloField]: winner[eloField] - lastComparison.winnerEloChange,
      });

      await this.updateMovie(lastComparison.loserId, {
        [eloField]: loser[eloField] - lastComparison.loserEloChange,
      });
    }

    // Remove the comparison
    const index = this.state.comparisons.findIndex((c) => c.id === lastComparison.id);
    if (index !== -1) {
      this.state.comparisons.splice(index, 1);
    }

    await this.save();

    return lastComparison;
  }

  /**
   * Switch current player
   */
  async switchPlayer(player: Player): Promise<void> {
    this.state.currentPlayer = player;
    await this.saveDebounced();
  }

  /**
   * Get current player
   */
  getCurrentPlayer(): Player {
    return this.state.currentPlayer;
  }

  /**
   * Update settings
   */
  async updateSettings(settings: Partial<AppState['settings']>): Promise<void> {
    this.state.settings = {
      ...this.state.settings,
      ...settings,
    };
    await this.saveDebounced();
  }

  /**
   * Get settings
   */
  getSettings(): AppState['settings'] {
    return this.state.settings;
  }

  /**
   * Export data
   */
  async exportData(): Promise<string> {
    if (this.primarySource.export) {
      return this.primarySource.export();
    }
    return JSON.stringify(this.state, null, 2);
  }

  /**
   * Import data
   */
  async importData(data: string): Promise<void> {
    if (this.primarySource.import) {
      const importedState = await this.primarySource.import(data);
      this.state = {
        ...this.state,
        ...importedState,
      };
      await this.save();
    }
  }

  /**
   * Reset all data
   */
  async reset(): Promise<void> {
    this.state = LocalStorageSource.getInitialState();
    await this.save();
  }

  /**
   * Save state immediately
   */
  private async save(): Promise<void> {
    await this.primarySource.save(this.state);
  }

  /**
   * Save state with debouncing
   */
  private async saveDebounced(): Promise<void> {
    if (this.saveDebounceTimer) {
      clearTimeout(this.saveDebounceTimer);
    }

    this.saveDebounceTimer = setTimeout(async () => {
      await this.save();
      this.saveDebounceTimer = null;
    }, this.SAVE_DEBOUNCE_MS);
  }
}
