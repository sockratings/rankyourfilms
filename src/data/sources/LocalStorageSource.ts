/**
 * LocalStorage data source
 * Phase 1 primary data persistence layer
 */

import type { AppState, DataSource } from '../../types';
import { STORAGE_KEY, BACKUP_KEY, APP_VERSION, DEFAULT_K_FACTOR } from '../../core/constants';

export class LocalStorageSource implements DataSource {
  private storageKey: string;
  private backupKey: string;

  constructor(storageKey: string = STORAGE_KEY, backupKey: string = BACKUP_KEY) {
    this.storageKey = storageKey;
    this.backupKey = backupKey;
  }

  /**
   * Load app state from localStorage
   */
  async load(): Promise<AppState | null> {
    try {
      const data = localStorage.getItem(this.storageKey);

      if (!data) {
        return null;
      }

      const state: AppState = JSON.parse(data);

      // Validate the loaded state
      if (!this.validateState(state)) {
        console.error('Invalid state loaded from localStorage');
        return this.loadBackup();
      }

      return state;
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      return this.loadBackup();
    }
  }

  /**
   * Save app state to localStorage
   */
  async save(state: AppState): Promise<void> {
    try {
      // Create a backup of the current state before saving
      const currentData = localStorage.getItem(this.storageKey);
      if (currentData) {
        localStorage.setItem(this.backupKey, currentData);
      }

      // Save the new state
      const data = JSON.stringify(state);
      localStorage.setItem(this.storageKey, data);
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      throw new Error('Failed to save data to localStorage');
    }
  }

  /**
   * Export state as JSON string
   */
  async export(): Promise<string> {
    const state = await this.load();
    if (!state) {
      throw new Error('No data to export');
    }
    return JSON.stringify(state, null, 2);
  }

  /**
   * Import state from JSON string
   */
  async import(data: string): Promise<Partial<AppState>> {
    try {
      const state: AppState = JSON.parse(data);

      if (!this.validateState(state)) {
        throw new Error('Invalid state data');
      }

      return state;
    } catch (error) {
      console.error('Error importing data:', error);
      throw new Error('Failed to import data');
    }
  }

  /**
   * Load backup state
   */
  private async loadBackup(): Promise<AppState | null> {
    try {
      const data = localStorage.getItem(this.backupKey);

      if (!data) {
        return null;
      }

      const state: AppState = JSON.parse(data);

      if (!this.validateState(state)) {
        return null;
      }

      return state;
    } catch (error) {
      console.error('Error loading backup from localStorage:', error);
      return null;
    }
  }

  /**
   * Validate state structure
   */
  private validateState(state: any): state is AppState {
    if (!state || typeof state !== 'object') {
      return false;
    }

    if (!Array.isArray(state.movies) || !Array.isArray(state.comparisons)) {
      return false;
    }

    if (!state.currentPlayer || (state.currentPlayer !== 'amy' && state.currentPlayer !== 'adam')) {
      return false;
    }

    if (!state.settings || typeof state.settings !== 'object') {
      return false;
    }

    return true;
  }

  /**
   * Clear all data (for testing/reset)
   */
  async clear(): Promise<void> {
    localStorage.removeItem(this.storageKey);
    localStorage.removeItem(this.backupKey);
  }

  /**
   * Get initial state
   */
  static getInitialState(): AppState {
    return {
      movies: [],
      comparisons: [],
      currentPlayer: 'amy',
      settings: {
        kFactor: DEFAULT_K_FACTOR,
        theme: 'auto',
      },
      version: APP_VERSION,
    };
  }
}
