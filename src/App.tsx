/**
 * Main App Component
 */

import React, { useState, useRef } from 'react';
import { useMovies } from './hooks/useMovies';
import {
  Button,
  Card,
  Loading,
  Modal,
  PlayerSwitch,
  EmptyState,
  ConfirmModal,
} from './ui/components';
import {
  Film,
  Plus,
  Download,
  Upload,
  Trash2,
  BookmarkPlus,
  Menu,
  X,
} from 'lucide-react';
import { ComparisonGame } from './features/comparison/ComparisonGame';
import { RankingsView } from './features/rankings/RankingsView';
import { MovieForm } from './features/ratings/MovieForm';
import type { MovieFormData } from './types';
import { movieFormDataToMovie } from './utils/csv';
import { exportToCSV, importFromCSV, downloadFile, readFileAsText, generateCSVTemplate } from './utils/csv';
import { SAMPLE_MOVIES } from './utils/sampleData';
import { APP_NAME } from './core/constants';

type View = 'compare' | 'rankings' | 'movies';

function App() {
  const {
    movies,
    currentPlayer,
    isLoading,
    error,
    addMovie,
    addMovies,
    recordComparison,
    undoLastComparison,
    switchPlayer,
    resetData,
  } = useMovies();

  const [currentView, setCurrentView] = useState<View>('compare');
  const [isAddMovieOpen, setIsAddMovieOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle adding a movie
  const handleAddMovie = async (data: MovieFormData) => {
    const movie = movieFormDataToMovie(data);
    await addMovie(movie);
    setIsAddMovieOpen(false);
  };

  // Handle CSV export
  const handleExport = () => {
    const csv = exportToCSV(movies);
    const date = new Date().toISOString().split('T')[0];
    downloadFile(csv, `movie-rankings-${date}.csv`, 'text/csv');
  };

  // Handle CSV import
  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const content = await readFileAsText(file);
      const importedMovies = importFromCSV(content);
      const moviesWithIds = importedMovies.map(movieFormDataToMovie);
      await addMovies(moviesWithIds);

      alert(`Successfully imported ${moviesWithIds.length} movies!`);
    } catch (err) {
      alert('Failed to import CSV. Please check the file format.');
      console.error(err);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle template download
  const handleDownloadTemplate = () => {
    const template = generateCSVTemplate();
    downloadFile(template, 'movie-import-template.csv', 'text/csv');
  };

  // Handle loading sample data
  const handleLoadSampleData = async () => {
    const confirmation = window.confirm(
      'This will add sample movies to your collection. Continue?'
    );
    if (confirmation) {
      const moviesWithIds = SAMPLE_MOVIES.map(movieFormDataToMovie);
      await addMovies(moviesWithIds);
    }
  };

  // Handle reset
  const handleReset = async () => {
    await resetData();
    setShowResetConfirm(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="Loading your movie rankings..." fullScreen />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-lg">
                <Film className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {APP_NAME}
              </h1>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-4">
              <Button
                variant={currentView === 'compare' ? 'primary' : 'ghost'}
                onClick={() => setCurrentView('compare')}
                size="sm"
              >
                Compare
              </Button>
              <Button
                variant={currentView === 'rankings' ? 'primary' : 'ghost'}
                onClick={() => setCurrentView('rankings')}
                size="sm"
              >
                Rankings
              </Button>
              <PlayerSwitch
                currentPlayer={currentPlayer}
                onSwitch={switchPlayer}
              />
            </nav>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden mt-4 pb-4 border-t border-gray-200 dark:border-gray-700 pt-4 space-y-3">
              <Button
                variant={currentView === 'compare' ? 'primary' : 'ghost'}
                onClick={() => { setCurrentView('compare'); setIsMenuOpen(false); }}
                fullWidth
              >
                Compare
              </Button>
              <Button
                variant={currentView === 'rankings' ? 'primary' : 'ghost'}
                onClick={() => { setCurrentView('rankings'); setIsMenuOpen(false); }}
                fullWidth
              >
                Rankings
              </Button>
              <PlayerSwitch
                currentPlayer={currentPlayer}
                onSwitch={(player) => { switchPlayer(player); setIsMenuOpen(false); }}
              />
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <Card className="mb-6 bg-red-50 dark:bg-red-900 border-red-200 dark:border-red-700">
            <p className="text-red-800 dark:text-red-200">{error}</p>
          </Card>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              icon={Plus}
              onClick={() => setIsAddMovieOpen(true)}
            >
              Add Movie
            </Button>
            <Button
              variant="outline"
              icon={Upload}
              onClick={() => fileInputRef.current?.click()}
            >
              Import CSV
            </Button>
            <Button
              variant="outline"
              icon={Download}
              onClick={handleExport}
              disabled={movies.length === 0}
            >
              Export CSV
            </Button>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              variant="ghost"
              icon={Download}
              onClick={handleDownloadTemplate}
              size="sm"
            >
              Download Template
            </Button>
            {movies.length === 0 && (
              <Button
                variant="ghost"
                icon={BookmarkPlus}
                onClick={handleLoadSampleData}
                size="sm"
              >
                Load Sample Data
              </Button>
            )}
            <Button
              variant="ghost"
              icon={Trash2}
              onClick={() => setShowResetConfirm(true)}
              size="sm"
            >
              Reset All
            </Button>
          </div>
        </div>

        {/* Hidden file input for CSV import */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleImport}
          className="hidden"
        />

        {/* Views */}
        {currentView === 'compare' && (
          <ComparisonGame
            movies={movies}
            currentPlayer={currentPlayer}
            onComparison={recordComparison}
            onUndo={undoLastComparison}
          />
        )}

        {currentView === 'rankings' && (
          <RankingsView movies={movies} />
        )}

        {/* Empty state when no movies */}
        {movies.length === 0 && (
          <Card className="mt-8">
            <EmptyState
              icon={Film}
              title="No movies yet"
              description="Get started by adding your first movie, importing a CSV file, or loading sample data to try out the app."
              action={{
                label: 'Add Your First Movie',
                onClick: () => setIsAddMovieOpen(true),
                icon: Plus,
              }}
            />
          </Card>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {APP_NAME} - Phase 1: Standalone Web App
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {movies.length} movies • {currentPlayer === 'amy' ? 'Amy' : 'Adam'} is comparing
            </p>
          </div>
        </div>
      </footer>

      {/* Add Movie Modal */}
      <Modal
        isOpen={isAddMovieOpen}
        onClose={() => setIsAddMovieOpen(false)}
        title="Add New Movie"
        size="lg"
      >
        <MovieForm
          onSubmit={handleAddMovie}
          onCancel={() => setIsAddMovieOpen(false)}
        />
      </Modal>

      {/* Reset Confirmation Modal */}
      <ConfirmModal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={handleReset}
        title="Reset All Data"
        message="Are you sure you want to reset all data? This will delete all movies, comparisons, and rankings. This action cannot be undone."
        confirmText="Reset Everything"
        variant="danger"
      />
    </div>
  );
}

export default App;
