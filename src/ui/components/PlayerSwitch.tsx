/**
 * PlayerSwitch component for switching between Amy and Adam
 */

import React from 'react';
import { User } from 'lucide-react';
import type { Player } from '../../types';

export interface PlayerSwitchProps {
  currentPlayer: Player;
  onSwitch: (player: Player) => void;
}

export const PlayerSwitch: React.FC<PlayerSwitchProps> = ({
  currentPlayer,
  onSwitch,
}) => {
  return (
    <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-lg shadow-md p-1">
      <button
        onClick={() => onSwitch('amy')}
        className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-200 ${
          currentPlayer === 'amy'
            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md'
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
        }`}
      >
        <User className="h-5 w-5" />
        <span className="font-medium">Amy</span>
      </button>
      <button
        onClick={() => onSwitch('adam')}
        className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-200 ${
          currentPlayer === 'adam'
            ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md'
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
        }`}
      >
        <User className="h-5 w-5" />
        <span className="font-medium">Adam</span>
      </button>
    </div>
  );
};
