/**
 * Rankings View - Display movie rankings in three columns
 */

import React, { useState, useMemo } from 'react';
import type { Movie, FilterOptions } from '../../types';
import { Card, CardHeader, CardTitle, Select, EmptyState, Input } from '../../ui/components';
import { Trophy, ExternalLink } from 'lucide-react';
import { sortMovies, filterMovies, getUniqueDecades } from '../../utils/helpers';
import { EXTERNAL_LINKS } from '../../core/constants';

export interface RankingsViewProps {
  movies: Movie[];
}

export const RankingsView: React.FC<RankingsViewProps> = ({ movies }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDecade, setSelectedDecade] = useState<string>('all');

  const decades = useMemo(() => getUniqueDecades(movies), [movies]);

  const filters: FilterOptions = useMemo(() => {
    const f: FilterOptions = { searchQuery };
    if (selectedDecade !== 'all') {
      f.decade = parseInt(selectedDecade);
    }
    return f;
  }, [searchQuery, selectedDecade]);

  const filteredMovies = useMemo(() => filterMovies(movies, filters), [movies, filters]);

  // Sort movies by each category
  const overallRankings = useMemo(
    () => sortMovies(filteredMovies, { field: 'overallElo', direction: 'desc' }),
    [filteredMovies]
  );

  const amyRankings = useMemo(
    () => sortMovies(filteredMovies, { field: 'amyElo', direction: 'desc' }),
    [filteredMovies]
  );

  const adamRankings = useMemo(
    () => sortMovies(filteredMovies, { field: 'adamElo', direction: 'desc' }),
    [filteredMovies]
  );

  if (movies.length === 0) {
    return (
      <EmptyState
        icon={Trophy}
        title="No movies yet"
        description="Add some movies to see your rankings here."
      />
    );
  }

  return (
    <div className="w-full">
      {/* Filters */}
      <Card className="mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search movies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="w-full md:w-48">
            <Select
              value={selectedDecade}
              onChange={(e) => setSelectedDecade(e.target.value)}
              options={[
                { value: 'all', label: 'All Decades' },
                ...decades.map((d) => ({ value: d.toString(), label: `${d}s` })),
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Rankings Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <RankingColumn
          title="Overall Rankings"
          movies={overallRankings}
          eloField="overallElo"
          color="from-purple-500 to-pink-500"
        />
        <RankingColumn
          title="Amy's Rankings"
          movies={amyRankings}
          eloField="amyElo"
          color="from-purple-500 to-purple-700"
        />
        <RankingColumn
          title="Adam's Rankings"
          movies={adamRankings}
          eloField="adamElo"
          color="from-blue-500 to-cyan-500"
        />
      </div>
    </div>
  );
};

interface RankingColumnProps {
  title: string;
  movies: Movie[];
  eloField: 'overallElo' | 'amyElo' | 'adamElo';
  color: string;
}

const RankingColumn: React.FC<RankingColumnProps> = ({
  title,
  movies,
  eloField,
  color,
}) => {
  return (
    <Card padding="none" className="overflow-hidden">
      <CardHeader className={`bg-gradient-to-r ${color} text-white p-4`}>
        <CardTitle className="text-white flex items-center gap-2">
          <Trophy className="h-6 w-6" />
          {title}
        </CardTitle>
      </CardHeader>

      <div className="max-h-[70vh] overflow-y-auto">
        {movies.length === 0 ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            No movies match your filters
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {movies.map((movie, index) => (
              <MovieRankItem
                key={movie.id}
                movie={movie}
                rank={index + 1}
                elo={movie[eloField]}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};

interface MovieRankItemProps {
  movie: Movie;
  rank: number;
  elo: number;
}

const MovieRankItem: React.FC<MovieRankItemProps> = ({ movie, rank, elo }) => {
  const getMedalColor = (rank: number) => {
    if (rank === 1) return 'text-yellow-500';
    if (rank === 2) return 'text-gray-400';
    if (rank === 3) return 'text-orange-600';
    return 'text-gray-600 dark:text-gray-400';
  };

  return (
    <div className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
      <div className="flex items-start gap-3">
        {/* Rank */}
        <div className={`flex-shrink-0 w-8 text-center font-bold ${getMedalColor(rank)}`}>
          {rank <= 3 ? (
            <Trophy className="h-6 w-6 mx-auto" />
          ) : (
            <span className="text-lg">{rank}</span>
          )}
        </div>

        {/* Movie Info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-gray-900 dark:text-gray-100 truncate">
            {movie.title}
          </h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {movie.year}
          </p>

          {/* Ratings */}
          <div className="flex items-center gap-3 mt-2 text-xs text-gray-600 dark:text-gray-400">
            {movie.amyRating && (
              <span>Amy: {movie.amyRating}/10</span>
            )}
            {movie.adamRating && (
              <span>Adam: {movie.adamRating}/10</span>
            )}
          </div>

          {/* External Links */}
          <div className="flex items-center gap-2 mt-2">
            <a
              href={EXTERNAL_LINKS.imdb(movie.title, movie.year)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              IMDB <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={EXTERNAL_LINKS.rottenTomatoes(movie.title)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              RT <ExternalLink className="h-3 w-3" />
            </a>
            {movie.letterboxdId && (
              <a
                href={EXTERNAL_LINKS.letterboxd(movie.letterboxdId)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
              >
                Letterboxd <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>

        {/* ELO */}
        <div className="flex-shrink-0 text-right">
          <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
            {elo}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            ELO
          </div>
        </div>
      </div>
    </div>
  );
};
