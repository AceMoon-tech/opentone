import React from 'react';
import { CheckCircleIcon, AlertCircleIcon, InfoIcon, XCircleIcon } from 'lucide-react';
export interface MessageMetadata {
  recommendedContainer: 'toast' | 'banner' | 'modal' | 'inline';
  icon: 'success' | 'warning' | 'info' | 'error';
  content: string;
  title?: string;
  details?: string;
}
interface MessageContentProps {
  message: MessageMetadata;
  containerType?: 'toast' | 'banner' | 'modal' | 'inline';
  darkModeOptimized?: boolean;
}
const MessageContent: React.FC<MessageContentProps> = ({
  message,
  containerType,
  darkModeOptimized = false
}) => {
  // Determine the icon to display based on message type
  const iconMap = {
    success: <CheckCircleIcon aria-hidden="true" className="text-green-600 dark:text-green-400" size={containerType === 'banner' ? 20 : 24} />,
    warning: <AlertCircleIcon aria-hidden="true" className="text-yellow-600 dark:text-yellow-400" size={containerType === 'banner' ? 20 : 24} />,
    info: <InfoIcon aria-hidden="true" className="text-blue-600 dark:text-blue-400" size={containerType === 'banner' ? 20 : 24} />,
    error: <XCircleIcon aria-hidden="true" className="text-red-600 dark:text-red-400" size={containerType === 'banner' ? 20 : 24} />
  };
  const icon = iconMap[message.icon];
  // Determine the background color based on message type
  const bgColorMap = {
    success: 'bg-green-100 dark:bg-green-900/30',
    warning: 'bg-yellow-100 dark:bg-yellow-900/30',
    info: 'bg-blue-100 dark:bg-blue-900/30',
    error: 'bg-red-100 dark:bg-red-900/30'
  };
  // Determine the text color based on message type
  const textColorMap = {
    success: 'text-green-800 dark:text-green-200',
    warning: 'text-yellow-800 dark:text-yellow-200',
    info: 'text-blue-800 dark:text-blue-200',
    error: 'text-red-800 dark:text-red-200'
  };
  // For dark mode optimized banner, use high contrast text instead of colored text
  const darkOptimizedTextColorMap = {
    success: 'text-green-800 dark:text-slate-50',
    warning: 'text-yellow-800 dark:text-slate-50',
    info: 'text-blue-800 dark:text-slate-50',
    error: 'text-red-800 dark:text-slate-50'
  };
  // Determine ARIA role based on message type and container
  const getAriaRole = () => {
    if (message.icon === 'error') return 'alert';
    if (containerType === 'toast') return 'status';
    if (containerType === 'banner') return 'region';
    return undefined;
  };
  return <div className="flex items-start" role={getAriaRole()} aria-live={message.icon === 'error' ? 'assertive' : 'polite'}>
      <div className={`flex-shrink-0 ${containerType === 'toast' ? `${bgColorMap[message.icon]} p-2 rounded-full` : ''}`}>
        {icon}
      </div>
      <div className="ml-3">
        {message.title && <h3 className={`text-sm font-semibold ${containerType === 'banner' ? darkModeOptimized ? darkOptimizedTextColorMap[message.icon] : textColorMap[message.icon] : 'text-gray-900 dark:text-gray-100'} transition-colors duration-200`} id={`${containerType}-title`}>
            {message.title}
          </h3>}
        <p className={`mt-1 text-sm ${containerType === 'banner' ? darkModeOptimized ? darkOptimizedTextColorMap[message.icon] : textColorMap[message.icon] : 'text-gray-700 dark:text-slate-300'} transition-colors duration-200`} id={`${containerType}-content`}>
          {message.content}
        </p>
        {message.details && <p className={`mt-1 text-xs ${containerType === 'banner' ? darkModeOptimized ? 'text-gray-600 dark:text-gray-300' : textColorMap[message.icon] : 'text-gray-500 dark:text-slate-400'} transition-colors duration-200`} id={`${containerType}-details`}>
            {message.details}
          </p>}
      </div>
    </div>;
};
export default MessageContent;