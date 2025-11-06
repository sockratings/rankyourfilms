/**
 * Main hook for managing movie data
 */

import { useState, useEffect, useCallback } from 'react';
import type { Movie, Comparison, Player, AppState } from '../types';
import { DataAdapter } from '../data/DataAdapter';
import { calculateEloChange } from '../core/elo';
import { generateId } from '../utils/helpers';

// Singleton instance of DataAdapter
let dataAdapter: DataAdapter | null = null;

function getDataAdapter(): DataAdapter {
  if (!dataAdapter) {
    dataAdapter = new DataAdapter();
  }
  return dataAdapter;
}

export function useMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [comparisons, setComparisons] = useState<Comparison[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<Player>('amy');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize data adapter and load state
  useEffect(() => {
    const adapter = getDataAdapter();

    adapter
      .initialize()
      .then((state: AppState) => {
        setMovies(state.movies);
        setComparisons(state.comparisons);
        setCurrentPlayer(state.currentPlayer);
        setIsLoading(false);
      })
      .catch((err) => {
        setError('Failed to load data');
        setIsLoading(false);
        console.error(err);
      });
  }, []);

  // Refresh state from adapter
  const refreshState = useCallback(() => {
    const adapter = getDataAdapter();
    const state = adapter.getState();
    setMovies([...state.movies]);
    setComparisons([...state.comparisons]);
    setCurrentPlayer(state.currentPlayer);
  }, []);

  // Add a movie
  const addMovie = useCallback(async (movie: Movie) => {
    try {
      const adapter = getDataAdapter();
      await adapter.addMovie(movie);
      refreshState();
    } catch (err) {
      setError('Failed to add movie');
      console.error(err);
    }
  }, [refreshState]);

  // Add multiple movies
  const addMovies = useCallback(async (newMovies: Movie[]) => {
    try {
      const adapter = getDataAdapter();
      await adapter.addMovies(newMovies);
      refreshState();
    } catch (err) {
      setError('Failed to add movies');
      console.error(err);
    }
  }, [refreshState]);

  // Update a movie
  const updateMovie = useCallback(async (id: string, updates: Partial<Movie>) => {
    try {
      const adapter = getDataAdapter();
      await adapter.updateMovie(id, updates);
      refreshState();
    } catch (err) {
      setError('Failed to update movie');
      console.error(err);
    }
  }, [refreshState]);

  // Delete a movie
  const deleteMovie = useCallback(async (id: string) => {
    try {
      const adapter = getDataAdapter();
      await adapter.deleteMovie(id);
      refreshState();
    } catch (err) {
      setError('Failed to delete movie');
      console.error(err);
    }
  }, [refreshState]);

  // Record a comparison between two movies
  const recordComparison = useCallback(async (winnerId: string, loserId: string) => {
    try {
      const adapter = getDataAdapter();
      const winner = adapter.getMovie(winnerId);
      const loser = adapter.getMovie(loserId);

      if (!winner || !loser) {
        throw new Error('Movies not found');
      }

      const player = adapter.getCurrentPlayer();
      const eloField = player === 'amy' ? 'amyElo' : 'adamElo';

      // Calculate ELO changes
      const eloResult = calculateEloChange(winner[eloField], loser[eloField]);

      // Update movies
      await adapter.updateMovie(winnerId, {
        [eloField]: eloResult.winnerNewElo,
      });

      await adapter.updateMovie(loserId, {
        [eloField]: eloResult.loserNewElo,
      });

      // Record comparison
      const comparison: Comparison = {
        id: generateId(),
        timestamp: new Date().toISOString(),
        player,
        winnerId,
        loserId,
        winnerEloChange: eloResult.winnerChange,
        loserEloChange: eloResult.loserChange,
      };

      await adapter.addComparison(comparison);

      refreshState();
    } catch (err) {
      setError('Failed to record comparison');
      console.error(err);
    }
  }, [refreshState]);

  // Undo the last comparison
  const undoLastComparison = useCallback(async () => {
    try {
      const adapter = getDataAdapter();
      const undone = await adapter.undoLastComparison();
      refreshState();
      return undone;
    } catch (err) {
      setError('Failed to undo comparison');
      console.error(err);
      return null;
    }
  }, [refreshState]);

  // Switch current player
  const switchPlayer = useCallback(async (player: Player) => {
    try {
      const adapter = getDataAdapter();
      await adapter.switchPlayer(player);
      setCurrentPlayer(player);
    } catch (err) {
      setError('Failed to switch player');
      console.error(err);
    }
  }, []);

  // Export data
  const exportData = useCallback(async (): Promise<string> => {
    try {
      const adapter = getDataAdapter();
      return await adapter.exportData();
    } catch (err) {
      setError('Failed to export data');
      console.error(err);
      throw err;
    }
  }, []);

  // Import data
  const importData = useCallback(async (data: string) => {
    try {
      const adapter = getDataAdapter();
      await adapter.importData(data);
      refreshState();
    } catch (err) {
      setError('Failed to import data');
      console.error(err);
      throw err;
    }
  }, [refreshState]);

  // Reset all data
  const resetData = useCallback(async () => {
    try {
      const adapter = getDataAdapter();
      await adapter.reset();
      refreshState();
    } catch (err) {
      setError('Failed to reset data');
      console.error(err);
    }
  }, [refreshState]);

  return {
    movies,
    comparisons,
    currentPlayer,
    isLoading,
    error,
    addMovie,
    addMovies,
    updateMovie,
    deleteMovie,
    recordComparison,
    undoLastComparison,
    switchPlayer,
    exportData,
    importData,
    resetData,
  };
}
