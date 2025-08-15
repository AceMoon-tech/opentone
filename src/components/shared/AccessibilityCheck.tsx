import React from 'react';
import { CheckCircleIcon, AlertCircleIcon, InfoIcon, XCircleIcon, ZapIcon } from 'lucide-react';
interface AccessibilityCheckProps {
  id: string;
  type: string;
  title: string;
  description: string;
  status: 'success' | 'warning' | 'error' | 'info';
  quickFix: string | null;
  isFixed: boolean;
  onApplyFix: () => void;
}
const AccessibilityCheck: React.FC<AccessibilityCheckProps> = ({
  id,
  type,
  title,
  description,
  status,
  quickFix,
  isFixed,
  onApplyFix
}) => {
  // Get status icon and color
  const getStatusIcon = () => {
    switch (status) {
      case 'success':
        return <CheckCircleIcon size={18} className="text-success-500 dark:text-success-400" />;
      case 'warning':
        return <AlertCircleIcon size={18} className="text-warning-500 dark:text-warning-400" />;
      case 'error':
        return <XCircleIcon size={18} className="text-danger-500 dark:text-danger-400" />;
      case 'info':
        return <InfoIcon size={18} className="text-primary-500 dark:text-primary-400" />;
      default:
        return null;
    }
  };
  return <div className="p-4 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors duration-200" id={`accessibility-check-${id}`}>
      <div className="flex items-start">
        <div className="flex-shrink-0 mt-0.5">{getStatusIcon()}</div>
        <div className="ml-3 flex-1">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 transition-colors duration-200">
              {title}
            </h4>
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
              {type}
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300 transition-colors duration-200">
            {description}
          </p>
          {quickFix && !isFixed && <div className="mt-3">
              <button onClick={onApplyFix} className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-blue-400 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200" aria-label={`Apply fix: ${quickFix}`}>
                <ZapIcon size={16} className="mr-1.5" />
                {quickFix}
              </button>
            </div>}
          {isFixed && <div className="mt-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200 transition-colors duration-200">
                <CheckCircleIcon size={12} className="mr-1" />
                Fix applied
              </span>
            </div>}
        </div>
      </div>
    </div>;
};
export default AccessibilityCheck;