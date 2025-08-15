import React from 'react';
interface PreviewTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}
const PreviewTabs: React.FC<PreviewTabsProps> = ({
  activeTab,
  onTabChange
}) => {
  const tabs = ['toast', 'banner', 'modal', 'inline'];
  return <div className="flex space-x-6 overflow-x-auto h-full">
      {tabs.map(tab => <button key={tab} className={`h-full px-4 border-b-2 font-medium text-base whitespace-nowrap transition-colors flex items-center tracking-tight ${activeTab === tab ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'}`} onClick={() => onTabChange(tab)} aria-current={activeTab === tab ? 'page' : undefined}>
          {tab.charAt(0).toUpperCase() + tab.slice(1)}
        </button>)}
    </div>;
};
export default PreviewTabs;