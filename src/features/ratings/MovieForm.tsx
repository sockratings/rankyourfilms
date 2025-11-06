/**
 * MovieForm - Form for adding/editing movies
 */

import React, { useState } from 'react';
import type { MovieFormData } from '../../types';
import { Input, Button } from '../../ui/components';

export interface MovieFormProps {
  initialData?: Partial<MovieFormData>;
  onSubmit: (data: MovieFormData) => void;
  onCancel: () => void;
  isEdit?: boolean;
}

export const MovieForm: React.FC<MovieFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isEdit = false,
}) => {
  const [formData, setFormData] = useState<MovieFormData>({
    title: initialData?.title || '',
    year: initialData?.year || new Date().getFullYear(),
    amyRating: initialData?.amyRating,
    adamRating: initialData?.adamRating,
    rtCritic: initialData?.rtCritic,
    rtAudience: initialData?.rtAudience,
    imdbRating: initialData?.imdbRating,
    letterboxdId: initialData?.letterboxdId,
    tmdbId: initialData?.tmdbId,
    poster: initialData?.poster,
    onWatchlist: initialData?.onWatchlist || false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: keyof MovieFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.year || formData.year < 1800 || formData.year > new Date().getFullYear() + 10) {
      newErrors.year = 'Please enter a valid year';
    }

    if (formData.amyRating && (formData.amyRating < 1 || formData.amyRating > 10)) {
      newErrors.amyRating = 'Rating must be between 1 and 10';
    }

    if (formData.adamRating && (formData.adamRating < 1 || formData.adamRating > 10)) {
      newErrors.adamRating = 'Rating must be between 1 and 10';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <Input
            label="Title *"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            error={errors.title}
            placeholder="The Shawshank Redemption"
          />
        </div>

        <Input
          label="Year *"
          type="number"
          value={formData.year}
          onChange={(e) => handleChange('year', parseInt(e.target.value))}
          error={errors.year}
          placeholder="1994"
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            On Watchlist
          </label>
          <input
            type="checkbox"
            checked={formData.onWatchlist}
            onChange={(e) => handleChange('onWatchlist', e.target.checked)}
            className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
        </div>

        <Input
          label="Amy's Rating (1-10)"
          type="number"
          min="1"
          max="10"
          step="0.5"
          value={formData.amyRating || ''}
          onChange={(e) => handleChange('amyRating', e.target.value ? parseFloat(e.target.value) : undefined)}
          error={errors.amyRating}
          placeholder="8.5"
        />

        <Input
          label="Adam's Rating (1-10)"
          type="number"
          min="1"
          max="10"
          step="0.5"
          value={formData.adamRating || ''}
          onChange={(e) => handleChange('adamRating', e.target.value ? parseFloat(e.target.value) : undefined)}
          error={errors.adamRating}
          placeholder="9.0"
        />

        <Input
          label="RT Critic Score (%)"
          type="number"
          min="0"
          max="100"
          value={formData.rtCritic || ''}
          onChange={(e) => handleChange('rtCritic', e.target.value ? parseFloat(e.target.value) : undefined)}
          placeholder="91"
        />

        <Input
          label="RT Audience Score (%)"
          type="number"
          min="0"
          max="100"
          value={formData.rtAudience || ''}
          onChange={(e) => handleChange('rtAudience', e.target.value ? parseFloat(e.target.value) : undefined)}
          placeholder="98"
        />

        <Input
          label="IMDB Rating"
          type="number"
          min="0"
          max="10"
          step="0.1"
          value={formData.imdbRating || ''}
          onChange={(e) => handleChange('imdbRating', e.target.value ? parseFloat(e.target.value) : undefined)}
          placeholder="9.3"
        />

        <Input
          label="Letterboxd ID"
          value={formData.letterboxdId || ''}
          onChange={(e) => handleChange('letterboxdId', e.target.value)}
          placeholder="the-shawshank-redemption"
          helperText="The slug from the Letterboxd URL"
        />

        <Input
          label="TMDB ID"
          value={formData.tmdbId || ''}
          onChange={(e) => handleChange('tmdbId', e.target.value)}
          placeholder="278"
        />

        <div className="md:col-span-2">
          <Input
            label="Poster URL"
            value={formData.poster || ''}
            onChange={(e) => handleChange('poster', e.target.value)}
            placeholder="https://image.tmdb.org/t/p/w500/..."
          />
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-4">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {isEdit ? 'Update Movie' : 'Add Movie'}
        </Button>
      </div>
    </form>
  );
};
