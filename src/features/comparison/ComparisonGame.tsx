/**
 * Comparison Game - Main component for movie comparisons
 */

import React, { useState, useEffect } from 'react';
import type { Movie, Player } from '../../types';
import { Card } from '../../ui/components';
import { Trophy, Undo2 } from 'lucide-react';
import { Button, EmptyState } from '../../ui/components';
import { randomPair } from '../../utils/helpers';

export interface ComparisonGameProps {
  movies: Movie[];
  currentPlayer: Player;
  onComparison: (winnerId: string, loserId: string) => void;
  onUndo: () => void;
}

export const ComparisonGame: React.FC<ComparisonGameProps> = ({
  movies,
  currentPlayer,
  onComparison,
  onUndo,
}) => {
  const [currentPair, setCurrentPair] = useState<[Movie, Movie] | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedWinner, setSelectedWinner] = useState<string | null>(null);

  // Get a new random pair of movies
  const getNewPair = () => {
    const pair = randomPair(movies);
    setCurrentPair(pair);
    setSelectedWinner(null);
  };

  useEffect(() => {
    if (movies.length >= 2 && !currentPair) {
      getNewPair();
    }
  }, [movies]);

  const handleChoice = async (winnerId: string, loserId: string) => {
    if (isAnimating) return;

    setIsAnimating(true);
    setSelectedWinner(winnerId);

    // Wait for animation
    await new Promise((resolve) => setTimeout(resolve, 600));

    onComparison(winnerId, loserId);

    // Get new pair
    getNewPair();
    setIsAnimating(false);
  };

  const handleUndo = async () => {
    await onUndo();
    getNewPair();
  };

  if (movies.length < 2) {
    return (
      <EmptyState
        icon={Trophy}
        title="Not enough movies"
        description="Add at least 2 movies to start comparing them."
      />
    );
  }

  if (!currentPair) {
    return null;
  }

  const [movieA, movieB] = currentPair;
  const playerName = currentPlayer === 'amy' ? 'Amy' : 'Adam';
  const eloField = currentPlayer === 'amy' ? 'amyElo' : 'adamElo';

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Which movie do you prefer, {playerName}?
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Click on the movie you like better to update your rankings
        </p>
      </div>

      {/* Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Movie A */}
        <ComparisonCard
          movie={movieA}
          elo={movieA[eloField]}
          isSelected={selectedWinner === movieA.id}
          isDisabled={isAnimating}
          onClick={() => handleChoice(movieA.id, movieB.id)}
        />

        {/* Movie B */}
        <ComparisonCard
          movie={movieB}
          elo={movieB[eloField]}
          isSelected={selectedWinner === movieB.id}
          isDisabled={isAnimating}
          onClick={() => handleChoice(movieB.id, movieA.id)}
        />
      </div>

      {/* Actions */}
      <div className="flex justify-center gap-4">
        <Button
          variant="ghost"
          icon={Undo2}
          onClick={handleUndo}
          disabled={isAnimating}
        >
          Undo Last Choice
        </Button>
        <Button
          variant="outline"
          onClick={getNewPair}
          disabled={isAnimating}
        >
          Skip This Pair
        </Button>
      </div>
    </div>
  );
};

interface ComparisonCardProps {
  movie: Movie;
  elo: number;
  isSelected: boolean;
  isDisabled: boolean;
  onClick: () => void;
}

const ComparisonCard: React.FC<ComparisonCardProps> = ({
  movie,
  elo,
  isSelected,
  isDisabled,
  onClick,
}) => {
  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={`relative transition-all duration-300 ${
        isSelected
          ? 'scale-105 ring-4 ring-green-500'
          : 'hover:scale-105 hover:shadow-2xl'
      } ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <Card
        padding="none"
        className={`overflow-hidden h-full ${
          isSelected ? 'bg-green-50 dark:bg-green-900' : ''
        }`}
      >
        {/* Poster / Visual */}
        <div className="aspect-[2/3] bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center">
          {movie.poster ? (
            <img
              src={movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center p-6">
              <Trophy className="h-16 w-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 font-medium">
                No poster available
              </p>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-6">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            {movie.title}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {movie.year}
          </p>

          {/* ELO Rating */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Current ELO
            </span>
            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {elo}
            </span>
          </div>

          {/* Ratings */}
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-2 gap-2 text-sm">
              {movie.amyRating && (
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Amy:</span>
                  <span className="ml-1 font-medium">{movie.amyRating}/10</span>
                </div>
              )}
              {movie.adamRating && (
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Adam:</span>
                  <span className="ml-1 font-medium">{movie.adamRating}/10</span>
                </div>
              )}
              {movie.imdbRating && (
                <div>
                  <span className="text-gray-600 dark:text-gray-400">IMDB:</span>
                  <span className="ml-1 font-medium">{movie.imdbRating}/10</span>
                </div>
              )}
              {movie.rtCritic && (
                <div>
                  <span className="text-gray-600 dark:text-gray-400">RT:</span>
                  <span className="ml-1 font-medium">{movie.rtCritic}%</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Selected overlay */}
        {isSelected && (
          <div className="absolute inset-0 bg-green-500 bg-opacity-20 flex items-center justify-center">
            <div className="bg-green-500 rounded-full p-4">
              <Trophy className="h-12 w-12 text-white" />
            </div>
          </div>
        )}
      </Card>
    </button>
  );
};
