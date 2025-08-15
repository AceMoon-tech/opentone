import React from 'react';
import { LoaderIcon } from 'lucide-react';
interface QuickReplyChipProps {
  text: string;
  onClick: () => void;
  isProcessing?: boolean;
}
const QuickReplyChip: React.FC<QuickReplyChipProps> = ({
  text,
  onClick,
  isProcessing = false
}) => {
  return <button type="button" onClick={onClick} disabled={isProcessing} className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-full text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors w-full justify-between disabled:opacity-70 disabled:cursor-not-allowed" aria-label={`${text} - Apply this transformation to your message`}>
      <span>{text}</span>
      {isProcessing && <LoaderIcon size={16} className="animate-spin text-indigo-500 ml-2" aria-hidden="true" />}
    </button>;
};
export default QuickReplyChip;