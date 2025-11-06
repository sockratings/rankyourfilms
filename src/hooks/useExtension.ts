/**
 * Extension integration hook
 * Phase 1: Returns unavailable status (stub for future implementation)
 * Future phases: Will integrate with browser extension for Letterboxd sync
 */

import type { ExtensionState } from '../types';

export function useExtension(): ExtensionState & {
  syncWithLetterboxd: () => Promise<null>;
} {
  // Phase 1: Extension not available
  // Future phases will check for extension installation and provide sync capabilities
  return {
    isInstalled: false,
    canSync: false,
    syncStatus: 'unavailable' as const,
    syncWithLetterboxd: async () => null,
  };
}
