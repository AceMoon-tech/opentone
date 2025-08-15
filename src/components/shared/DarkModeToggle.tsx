import React from 'react';
import { SunIcon, MoonIcon } from 'lucide-react';
interface DarkModeToggleProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}
const DarkModeToggle: React.FC<DarkModeToggleProps> = ({
  isDarkMode,
  toggleDarkMode
}) => {
  return <button onClick={toggleDarkMode} className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200 ease-in-out hover:bg-gray-200 dark:hover:bg-gray-600" aria-pressed={isDarkMode} aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
      <span className="sr-only">
        {isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      </span>
      {isDarkMode ? <SunIcon size={20} className="text-warning-400" /> : <MoonIcon size={20} className="text-primary-600" />}
    </button>;
};
export default DarkModeToggle;