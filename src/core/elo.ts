/**
 * ELO Rating System for Movie Rankings
 *
 * Uses the standard ELO formula with a K-factor of 32.
 * Expected score is calculated using the logistic curve.
 */

import type { EloCalculation } from '../types';
import { DEFAULT_K_FACTOR, MIN_ELO, MAX_ELO } from './constants';

/**
 * Calculate the expected score for a player given two ratings
 * @param ratingA - Rating of player A
 * @param ratingB - Rating of player B
 * @returns Expected score for player A (0-1)
 */
export function calculateExpectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

/**
 * Calculate new ELO ratings after a comparison
 * @param winnerElo - Current ELO of the winner
 * @param loserElo - Current ELO of the loser
 * @param kFactor - K-factor for the calculation (default: 32)
 * @returns New ELO ratings and changes for both movies
 */
export function calculateEloChange(
  winnerElo: number,
  loserElo: number,
  kFactor: number = DEFAULT_K_FACTOR
): EloCalculation {
  // Calculate expected scores
  const expectedWinner = calculateExpectedScore(winnerElo, loserElo);
  const expectedLoser = calculateExpectedScore(loserElo, winnerElo);

  // Calculate ELO changes (winner gets 1, loser gets 0)
  const winnerChange = Math.round(kFactor * (1 - expectedWinner));
  const loserChange = Math.round(kFactor * (0 - expectedLoser));

  // Calculate new ratings
  let winnerNewElo = winnerElo + winnerChange;
  let loserNewElo = loserElo + loserChange;

  // Clamp ratings to valid range
  winnerNewElo = Math.max(MIN_ELO, Math.min(MAX_ELO, winnerNewElo));
  loserNewElo = Math.max(MIN_ELO, Math.min(MAX_ELO, loserNewElo));

  return {
    winnerNewElo,
    loserNewElo,
    winnerChange,
    loserChange,
  };
}

/**
 * Calculate the combined ELO rating from two individual ratings
 * Uses the average of the two ratings
 * @param amyElo - Amy's ELO rating
 * @param adamElo - Adam's ELO rating
 * @returns Combined ELO rating
 */
export function calculateOverallElo(amyElo: number, adamElo: number): number {
  return Math.round((amyElo + adamElo) / 2);
}

/**
 * Convert a manual rating (1-10) to an estimated ELO rating
 * Useful for initializing ELO when users provide manual ratings
 * @param rating - Manual rating from 1-10
 * @returns Estimated ELO rating
 */
export function ratingToElo(rating: number): number {
  // Map 1-10 rating to 1000-2000 ELO range
  // Rating of 5.5 maps to default ELO of 1500
  const minElo = 1000;
  const maxElo = 2000;
  const minRating = 1;
  const maxRating = 10;

  const normalized = (rating - minRating) / (maxRating - minRating);
  return Math.round(minElo + normalized * (maxElo - minElo));
}

/**
 * Estimate a manual rating (1-10) from an ELO rating
 * @param elo - ELO rating
 * @returns Estimated manual rating (1-10)
 */
export function eloToRating(elo: number): number {
  // Map 1000-2000 ELO range to 1-10 rating
  const minElo = 1000;
  const maxElo = 2000;
  const minRating = 1;
  const maxRating = 10;

  const normalized = (elo - minElo) / (maxElo - minElo);
  const rating = minRating + normalized * (maxRating - minRating);

  // Clamp to valid range and round to 1 decimal
  return Math.max(minRating, Math.min(maxRating, Math.round(rating * 10) / 10));
}
