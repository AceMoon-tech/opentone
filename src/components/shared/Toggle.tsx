import React from 'react';
interface ToggleProps {
  leftOption: string;
  rightOption: string;
  value: string;
  onChange: (value: string) => void;
}
const Toggle: React.FC<ToggleProps> = ({
  leftOption,
  rightOption,
  value,
  onChange
}) => {
  return <div className="flex w-full">
      <div className="flex w-full rounded-lg overflow-hidden border border-gray-200 dark:border-dark-border shadow-sm transition-colors duration-200">
        <button onClick={() => onChange(leftOption.toLowerCase())} className={`flex-1 py-2 px-4 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 ${value === leftOption.toLowerCase() ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`} aria-pressed={value === leftOption.toLowerCase()} aria-label={`Switch to ${leftOption} mode`}>
          {leftOption}
        </button>
        <button onClick={() => onChange(rightOption.toLowerCase())} className={`flex-1 py-2 px-4 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 ${value === rightOption.toLowerCase() ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`} aria-pressed={value === rightOption.toLowerCase()} aria-label={`Switch to ${rightOption} mode`}>
          {rightOption}
        </button>
      </div>
    </div>;
};
export default Toggle;