import React, { useEffect, useState, useRef } from 'react';
import { XIcon, CheckCircleIcon, AlertCircleIcon } from 'lucide-react';
interface NotificationProps {
  message: string;
  type: 'success' | 'error' | 'info';
  isVisible: boolean;
  onClose: () => void;
  autoClose?: boolean;
  autoCloseTime?: number;
}
const Notification: React.FC<NotificationProps> = ({
  message,
  type,
  isVisible,
  onClose,
  autoClose = true,
  autoCloseTime = 6000
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  // Check for reduced motion preference
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mediaQuery.matches);
      const handleChange = (e: MediaQueryListEvent) => {
        setPrefersReducedMotion(e.matches);
      };
      mediaQuery.addEventListener('change', handleChange);
      return () => {
        mediaQuery.removeEventListener('change', handleChange);
      };
    }
  }, []);
  // Handle auto-close with pause/resume functionality
  useEffect(() => {
    if (isVisible && autoClose && !isPaused) {
      // Clear any existing timer
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      // Set new timer
      timerRef.current = setTimeout(() => {
        onClose();
      }, autoCloseTime);
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isVisible, autoClose, autoCloseTime, onClose, isPaused]);
  // Handle mouse enter/leave to pause/resume timer
  const handleMouseEnter = () => {
    setIsPaused(true);
  };
  const handleMouseLeave = () => {
    setIsPaused(false);
  };
  // Handle focus/blur to pause/resume timer
  const handleFocus = () => {
    setIsPaused(true);
  };
  const handleBlur = (e: React.FocusEvent) => {
    // Only unpause if focus is moving outside the notification
    if (notificationRef.current && !notificationRef.current.contains(e.relatedTarget as Node)) {
      setIsPaused(false);
    }
  };
  // Handle Escape key to dismiss
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };
  if (!isVisible) return null;
  const typeConfig = {
    success: {
      icon: <CheckCircleIcon size={20} className="text-green-500" />,
      bg: 'bg-green-50 dark:bg-green-900/30',
      border: 'border-green-200 dark:border-green-800',
      text: 'text-green-800 dark:text-green-200',
      buttonHover: 'hover:bg-green-100 dark:hover:bg-green-800',
      ring: 'focus:ring-green-500 dark:focus:ring-green-400'
    },
    error: {
      icon: <AlertCircleIcon size={20} className="text-red-500" />,
      bg: 'bg-red-50 dark:bg-red-900/30',
      border: 'border-red-200 dark:border-red-800',
      text: 'text-red-800 dark:text-red-200',
      buttonHover: 'hover:bg-red-100 dark:hover:bg-red-800',
      ring: 'focus:ring-red-500 dark:focus:ring-red-400'
    },
    info: {
      icon: <AlertCircleIcon size={20} className="text-blue-500" />,
      bg: 'bg-blue-50 dark:bg-blue-900/30',
      border: 'border-blue-200 dark:border-blue-800',
      text: 'text-blue-800 dark:text-blue-200',
      buttonHover: 'hover:bg-blue-100 dark:hover:bg-blue-800',
      ring: 'focus:ring-blue-500 dark:focus:ring-blue-400'
    }
  };
  const config = typeConfig[type];
  return <div className={`fixed top-4 right-4 z-50 ${prefersReducedMotion ? '' : 'animate-fade-in'}`} ref={notificationRef} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave} onFocus={handleFocus} onBlur={handleBlur} onKeyDown={handleKeyDown} tabIndex={0} role="status" aria-live="polite">
      <div className={`p-4 rounded-lg ${config.bg} border ${config.border} shadow-md max-w-md`}>
        <div className="flex items-start">
          <div className="flex-shrink-0">{config.icon}</div>
          <div className="ml-3 flex-1">
            <p className={`text-sm font-medium ${config.text}`}>{message}</p>
          </div>
          <div className="ml-4 flex-shrink-0 flex">
            <button className={`rounded-md inline-flex ${config.text} ${config.buttonHover} focus:outline-none focus:ring-2 focus:ring-offset-2 ${config.ring} p-1`} onClick={onClose} aria-label="Dismiss notification">
              <XIcon size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>;
};
export default Notification;