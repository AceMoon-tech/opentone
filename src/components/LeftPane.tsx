import React, { useEffect, useState, useRef, Component } from 'react';
import { MicIcon, InfoIcon, CheckIcon, UndoIcon, CheckCircleIcon, AlertCircleIcon, InfoIcon as InfoIconMessage, XCircleIcon, TrashIcon, XIcon, ArrowDownIcon } from 'lucide-react';
import Toggle from './shared/Toggle';
import ConfirmationModal from './shared/ConfirmationModal';
import FormMode from './FormMode';
import DarkModeToggle from './shared/DarkModeToggle';
interface LeftPaneProps {
  onMessageSubmit: (message: string, updatePreview?: boolean) => Promise<any>;
  onHeaderChange: (text: string) => void;
  onBodyChange: (text: string) => void;
  headerText: string;
  bodyText: string;
  onUndoLastMessage?: () => void;
  chatHistory: {
    headerText: string;
    bodyText: string;
    timestamp: string;
    icon: 'success' | 'warning' | 'info' | 'error';
    id: string;
  }[];
  onIntentDetected?: (intent: 'success' | 'warning' | 'info' | 'error') => void;
  onDeleteMessage?: (messageId: string) => void;
  onClearAllMessages?: () => void;
  isDarkMode?: boolean;
  toggleDarkMode?: () => void;
}
// Message intent detection patterns
const intentPatterns = {
  error: ['error', 'failed', 'failure', 'invalid', 'wrong', 'denied', 'rejected', 'unable', 'cannot', "can't", 'not allowed', 'forbidden', 'prohibited', 'problem', 'issue', 'exception', 'crashed', 'unsuccessful', 'not found', 'missing', 'incorrect', 'sorry', 'unfortunately', 'denied', '404', 'fatal'],
  warning: ['warning', 'caution', 'careful', 'attention', 'alert', 'notice', 'note', 'important', 'reminder', 'be aware', 'heads up', 'watch out', 'take care', 'pending', 'almost', 'expiring', 'expiration', 'limited', 'low', 'slow', 'delayed', 'wait', 'retry', 'running low', 'few remaining', 'limited access'],
  success: ['success', 'successful', 'completed', 'done', 'finished', 'confirmed', 'approved', 'verified', 'valid', 'correct', 'accepted', 'saved', 'updated', 'created', 'added', 'uploaded', 'sent', 'thank you', 'thanks', 'great', 'awesome', 'excellent', 'perfect', 'well done', 'congratulations', 'congrats'],
  info: ['info', 'information', 'notification', 'notice', 'update', 'fyi', 'for your information', 'just so you know', 'introducing', 'new', 'announcement', 'announcing', 'inform', 'notify', 'reminder', 'remember', 'note', 'tip', 'hint', 'help', 'guide', 'tutorial', 'learn', 'discover']
};
const LeftPane: React.FC<LeftPaneProps> = ({
  onMessageSubmit,
  onHeaderChange,
  onBodyChange,
  headerText,
  bodyText,
  onUndoLastMessage,
  chatHistory,
  onIntentDetected,
  onDeleteMessage,
  onClearAllMessages,
  isDarkMode = false,
  toggleDarkMode
}) => {
  const [mode, setMode] = useState('chat'); // 'chat' or 'form'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const [tooltipContent, setTooltipContent] = useState('');
  const [tooltipPosition, setTooltipPosition] = useState({
    top: 0,
    left: 0
  });
  const [activeTooltipId, setActiveTooltipId] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [toastInteracted, setToastInteracted] = useState(false);
  const [detectedIntent, setDetectedIntent] = useState<'success' | 'warning' | 'info' | 'error'>('success');
  const [showClearConfirmation, setShowClearConfirmation] = useState(false);
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);
  const [focusedMessageId, setFocusedMessageId] = useState<string | null>(null);
  const [showMicPermissionBanner, setShowMicPermissionBanner] = useState(false);
  const [micBannerInteracted, setMicBannerInteracted] = useState(false);
  const [micBannerShaking, setMicBannerShaking] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [inputAreaHeight, setInputAreaHeight] = useState(0);
  const [isScrolledUp, setIsScrolledUp] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isHeaderInputFocused, setIsHeaderInputFocused] = useState(false);
  const [isBodyInputFocused, setIsBodyInputFocused] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLButtonElement>(null);
  const headerInputRef = useRef<HTMLInputElement>(null);
  const bodyInputRef = useRef<HTMLTextAreaElement>(null);
  const chatHistoryRef = useRef<HTMLDivElement>(null);
  const undoButtonRef = useRef<HTMLButtonElement>(null);
  const clearAllButtonRef = useRef<HTMLButtonElement>(null);
  const micBannerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const modeToggleRef = useRef<HTMLDivElement>(null);
  const inputAreaRef = useRef<HTMLDivElement>(null);
  const topRegionRef = useRef<HTMLDivElement>(null);
  const bottomRegionRef = useRef<HTMLDivElement>(null);
  // Character limits
  const headerCharLimit = 80;
  const bodyCharLimit = 300;
  // Check for mobile device on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  // Measure header height on mount and window resize
  useEffect(() => {
    const measureHeaderHeight = () => {
      if (headerRef.current && modeToggleRef.current) {
        const logoHeight = headerRef.current.offsetHeight;
        const toggleHeight = modeToggleRef.current.offsetHeight;
        const totalHeight = logoHeight + toggleHeight;
        setHeaderHeight(totalHeight);
        document.documentElement.style.setProperty('--header-h', `${totalHeight}px`);
      }
    };
    measureHeaderHeight();
    window.addEventListener('resize', measureHeaderHeight);
    return () => window.removeEventListener('resize', measureHeaderHeight);
  }, []);
  // Measure input area height for chat mode
  useEffect(() => {
    if (mode === 'chat') {
      const measureInputAreaHeight = () => {
        if (inputAreaRef.current) {
          const height = inputAreaRef.current.offsetHeight;
          setInputAreaHeight(height);
          document.documentElement.style.setProperty('--input-h', `${height}px`);
        }
      };
      // Initial measurement
      measureInputAreaHeight();
      // Re-measure on window resize
      window.addEventListener('resize', measureInputAreaHeight);
      // Cleanup
      return () => {
        window.removeEventListener('resize', measureInputAreaHeight);
      };
    } else {
      // Reset input area height when not in chat mode
      setInputAreaHeight(0);
      document.documentElement.style.setProperty('--input-h', '0px');
    }
  }, [mode, headerText, bodyText]);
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
  // Auto-scroll to bottom when chat history changes
  useEffect(() => {
    if (chatHistoryRef.current && !isScrolledUp) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [chatHistory, isScrolledUp]);
  // Handle scroll event to detect when user has scrolled up
  const handleHistoryScroll = () => {
    if (chatHistoryRef.current) {
      const {
        scrollTop,
        scrollHeight,
        clientHeight
      } = chatHistoryRef.current;
      // If we're more than 100px from the bottom, consider it "scrolled up"
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
      setIsScrolledUp(!isNearBottom);
    }
  };
  // Scroll to bottom function
  const scrollToBottom = () => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTo({
        top: chatHistoryRef.current.scrollHeight,
        behavior: 'smooth'
      });
      setIsScrolledUp(false);
    }
  };
  // Handle toast auto-dismissal with pause functionality
  useEffect(() => {
    let toastTimer: NodeJS.Timeout | null = null;
    if (showSuccessToast && !toastInteracted) {
      toastTimer = setTimeout(() => {
        setShowSuccessToast(false);
      }, 6000); // Updated to 6 seconds
    }
    return () => {
      if (toastTimer) clearTimeout(toastTimer);
    };
  }, [showSuccessToast, toastInteracted]);
  // Handle microphone permission banner auto-dismissal with pause functionality
  useEffect(() => {
    let micBannerTimer: NodeJS.Timeout | null = null;
    if (showMicPermissionBanner && !micBannerInteracted) {
      micBannerTimer = setTimeout(() => {
        setShowMicPermissionBanner(false);
      }, 6000); // 6 seconds
    }
    return () => {
      if (micBannerTimer) clearTimeout(micBannerTimer);
    };
  }, [showMicPermissionBanner, micBannerInteracted]);
  // Set focus to undo button when toast appears
  useEffect(() => {
    if (showSuccessToast && undoButtonRef.current) {
      undoButtonRef.current.focus();
    }
  }, [showSuccessToast]);
  // Handle microphone button click
  const handleMicrophoneClick = () => {
    if (showMicPermissionBanner) {
      // If banner is already visible, reset timer and add shake animation
      setMicBannerInteracted(false);
      if (!prefersReducedMotion) {
        setMicBannerShaking(true);
        setTimeout(() => setMicBannerShaking(false), 500);
      }
    } else {
      // Show the banner
      setShowMicPermissionBanner(true);
      setMicBannerInteracted(false);
    }
  };
  // Mark mic banner as interacted with (to pause timer)
  const handleMicBannerInteraction = () => {
    setMicBannerInteracted(true);
  };
  // Handle mic banner keyboard events
  const handleMicBannerKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setShowMicPermissionBanner(false);
    }
  };
  // Analyze text to detect intent
  const detectMessageIntent = (headerText: string, bodyText: string): 'success' | 'warning' | 'info' | 'error' => {
    const combinedText = (headerText + ' ' + bodyText).toLowerCase();
    // Score counter for each intent type
    const scores = {
      error: 0,
      warning: 0,
      success: 0,
      info: 0
    };
    // Check for patterns in the text
    Object.entries(intentPatterns).forEach(([intent, patterns]) => {
      patterns.forEach(pattern => {
        // Use word boundary to match whole words
        const regex = new RegExp(`\\b${pattern}\\b`, 'i');
        if (regex.test(combinedText)) {
          scores[intent as keyof typeof scores] += 1;
          // Give higher weight to matches in the header
          if (headerText.toLowerCase().includes(pattern.toLowerCase())) {
            scores[intent as keyof typeof scores] += 2;
          }
        }
      });
    });
    // Specific case handling for common patterns
    if (/thank|congrat/i.test(combinedText)) {
      scores.success += 3;
    }
    if (/error|fail|invalid/i.test(combinedText)) {
      scores.error += 3;
    }
    if (/warning|caution|alert/i.test(combinedText)) {
      scores.warning += 3;
    }
    if (/info|fyi|update|notif/i.test(combinedText)) {
      scores.info += 3;
    }
    // Determine the highest scoring intent
    let highestScore = 0;
    let detectedIntent: 'success' | 'warning' | 'info' | 'error' = 'info'; // Default to info
    Object.entries(scores).forEach(([intent, score]) => {
      if (score > highestScore) {
        highestScore = score;
        detectedIntent = intent as 'success' | 'warning' | 'info' | 'error';
      }
    });
    // If no clear intent is detected, use context clues
    if (highestScore === 0) {
      // Check for question marks (likely info)
      if (combinedText.includes('?')) {
        detectedIntent = 'info';
      }
      // Check for exclamation marks (could be warning or success)
      else if (combinedText.includes('!')) {
        // If positive words are present, likely success
        if (/great|good|nice|well|thank/i.test(combinedText)) {
          detectedIntent = 'success';
        } else {
          detectedIntent = 'warning';
        }
      }
      // Default to info for neutral messages
      else {
        detectedIntent = 'info';
      }
    }
    return detectedIntent;
  };
  // Update intent when input changes
  useEffect(() => {
    if (headerText || bodyText) {
      const intent = detectMessageIntent(headerText, bodyText);
      setDetectedIntent(intent);
      // Notify parent component about the detected intent
      if (onIntentDetected) {
        onIntentDetected(intent);
      }
    }
  }, [headerText, bodyText, onIntentDetected]);
  // Handle message submission
  const handleSubmit = () => {
    if ((headerText.trim() || bodyText.trim()) && !isSubmitting) {
      setIsSubmitting(true);
      // Format the message with both header and body
      const formattedMessage = bodyText.trim() ? `${headerText.trim()}\n\n${bodyText.trim()}` : headerText.trim();
      // Final intent check before submission
      const finalIntent = detectMessageIntent(headerText, bodyText);
      if (onIntentDetected) {
        onIntentDetected(finalIntent);
      }
      // Call the onMessageSubmit prop with the formatted message
      onMessageSubmit(formattedMessage, true).then(() => {
        // Show success toast
        setShowSuccessToast(true);
        setToastInteracted(false);
        // Focus on the header input after clearing
        setTimeout(() => {
          if (headerInputRef.current) {
            headerInputRef.current.focus();
          }
        }, 0);
        // Ensure we scroll to bottom for new messages
        setIsScrolledUp(false);
      }).catch(error => {
        console.error('Error processing message:', error);
      }).finally(() => {
        setIsSubmitting(false);
      });
    }
  };
  // Handle Enter key press for the body textarea (with Ctrl key)
  const handleBodyKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && e.ctrlKey) {
      e.preventDefault(); // Prevent default to avoid newline
      handleSubmit();
    }
  };
  // Handle Enter key press for the header input
  const handleHeaderKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // Move focus to body input
      bodyInputRef.current?.focus();
    }
  };
  // Handle header text change with intent detection
  const handleHeaderTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newText = e.target.value;
    onHeaderChange(newText);
  };
  // Handle body text change with intent detection
  const handleBodyTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    onBodyChange(newText);
  };
  // Handle tooltip visibility
  const showTooltip = (id: string, e?: React.MouseEvent) => {
    const content = id === 'header-tooltip' ? 'The header text appears as the title of your notification. It should be concise and clearly communicate the main purpose of the message.' : 'The body text provides additional details and context for your notification. It will appear below the header in the selected container type.';
    setTooltipContent(content);
    setActiveTooltipId(id);
    // Position the tooltip relative to the icon if we have an event
    if (e) {
      const rect = (e.target as HTMLElement).getBoundingClientRect();
      const tooltipWidth = 280; // Approximate width of tooltip
      const tooltipHeight = 80; // Approximate height of tooltip
      const margin = 10; // Safety margin
      // Check if there's enough space below the icon
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      // Position above or below based on available space
      let top;
      if (spaceBelow >= tooltipHeight + margin || spaceBelow > spaceAbove) {
        // Position below the icon
        top = rect.bottom + window.scrollY + margin;
      } else {
        // Position above the icon
        top = rect.top + window.scrollY - tooltipHeight - margin;
      }
      // Calculate left position to center the tooltip relative to the icon
      let left = rect.left + window.scrollX - tooltipWidth / 2 + rect.width / 2;
      // Ensure tooltip doesn't extend beyond left edge of viewport
      left = Math.max(margin, left);
      // Ensure tooltip doesn't extend beyond right edge of viewport
      left = Math.min(window.innerWidth - tooltipWidth - margin, left);
      setTooltipPosition({
        top,
        left
      });
    }
    setIsTooltipVisible(true);
  };
  const hideTooltip = () => {
    setIsTooltipVisible(false);
    setActiveTooltipId(null);
  };
  // Handle keyboard events for the info icon
  const handleIconKeyDown = (e: React.KeyboardEvent<HTMLSpanElement>, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (activeTooltipId === id) {
        hideTooltip();
      } else {
        showTooltip(id);
      }
    } else if (e.key === 'Escape' && isTooltipVisible) {
      e.preventDefault();
      hideTooltip();
    }
  };
  // Handle toast keyboard events
  const handleToastKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setShowSuccessToast(false);
    }
  };
  // Handle undo action
  const handleUndo = () => {
    if (onUndoLastMessage) {
      onUndoLastMessage();
      setShowSuccessToast(false);
      // Return focus to the header input after undo
      setTimeout(() => {
        if (headerInputRef.current) {
          headerInputRef.current.focus();
        }
      }, 0);
    }
  };
  // Mark toast as interacted with
  const handleToastInteraction = () => {
    setToastInteracted(true);
  };
  // Handle delete message
  const handleDeleteMessage = (messageId: string) => {
    if (onDeleteMessage) {
      onDeleteMessage(messageId);
    }
  };
  // Handle clear all messages
  const handleClearAllConfirm = () => {
    setShowClearConfirmation(true);
  };
  const handleClearAll = () => {
    if (onClearAllMessages) {
      onClearAllMessages();
      setShowClearConfirmation(false);
      // Show success toast for clear all action
      setShowSuccessToast(true);
      setToastInteracted(false);
      // Return focus to the header input after clearing
      setTimeout(() => {
        if (headerInputRef.current) {
          headerInputRef.current.focus();
        }
      }, 0);
    }
  };
  const handleCancelClear = () => {
    setShowClearConfirmation(false);
    // Return focus to the clear all button
    setTimeout(() => {
      if (clearAllButtonRef.current) {
        clearAllButtonRef.current.focus();
      }
    }, 0);
  };
  // Handle message hover
  const handleMessageMouseEnter = (messageId: string) => {
    setHoveredMessageId(messageId);
  };
  const handleMessageMouseLeave = () => {
    setHoveredMessageId(null);
  };
  // Handle message focus
  const handleMessageFocus = (messageId: string) => {
    setFocusedMessageId(messageId);
  };
  const handleMessageBlur = () => {
    setFocusedMessageId(null);
  };
  // Get icon component based on message type
  const getIconComponent = (iconType: 'success' | 'warning' | 'info' | 'error') => {
    switch (iconType) {
      case 'success':
        return <CheckCircleIcon size={16} className="text-success-600 dark:text-success-400" />;
      case 'warning':
        return <AlertCircleIcon size={16} className="text-warning-600 dark:text-warning-400" />;
      case 'info':
        return <InfoIconMessage size={16} className="text-blue-600 dark:text-blue-400" />;
      case 'error':
        return <XCircleIcon size={16} className="text-danger-600 dark:text-danger-400" />;
      default:
        return <CheckCircleIcon size={16} className="text-success-600 dark:text-success-400" />;
    }
  };
  // Get intent indicator styles based on detected intent
  const getIntentIndicatorStyles = () => {
    switch (detectedIntent) {
      case 'success':
        return 'bg-success-50 dark:bg-success-900/30 text-success-800 dark:text-success-100 border-success-200 dark:border-success-700';
      case 'warning':
        return 'bg-warning-50 dark:bg-warning-900/30 text-warning-800 dark:text-warning-100 border-warning-200 dark:border-warning-700';
      case 'info':
        return 'bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-100 border-blue-200 dark:border-blue-700';
      case 'error':
        return 'bg-danger-50 dark:bg-danger-900/30 text-danger-800 dark:text-danger-100 border-danger-200 dark:border-danger-700';
      default:
        return 'bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-100 border-gray-200 dark:border-gray-700';
    }
  };
  // Get intent display name
  const getIntentDisplayName = () => {
    switch (detectedIntent) {
      case 'success':
        return 'Success';
      case 'warning':
        return 'Warning';
      case 'info':
        return 'Information';
      case 'error':
        return 'Error';
      default:
        return 'Information';
    }
  };
  // Get character counter styles
  const getCharCounterStyles = (currentLength: number, maxLength: number) => {
    if (currentLength >= maxLength) {
      return 'text-red-600 font-medium';
    } else if (currentLength >= maxLength * 0.9) {
      return 'text-yellow-600';
    }
    return 'text-gray-600 dark:text-gray-400';
  };
  // Clear header text only
  const clearHeaderText = () => {
    onHeaderChange('');
    // Focus the header input after clearing
    setTimeout(() => {
      if (headerInputRef.current) {
        headerInputRef.current.focus();
      }
    }, 0);
  };
  // Clear body text only
  const clearBodyText = () => {
    onBodyChange('');
    // Focus the body input after clearing
    setTimeout(() => {
      if (bodyInputRef.current) {
        bodyInputRef.current.focus();
      }
    }, 0);
  };
  return <div className="w-full h-full flex flex-col bg-white dark:bg-dark-card border-r border-gray-200 dark:border-dark-border transition-colors duration-200">
      {/* Logo */}
      <div ref={headerRef} className="h-16 px-6 flex items-center justify-between border-b border-gray-200 dark:border-dark-border bg-header-light dark:bg-header-dark flex-shrink-0 transition-colors duration-200">
        {isDarkMode ? <img src="/OpenTone_Logo_drk.jpg" alt="OpenTone Logo - Dark Mode" className="h-10 object-contain" /> : <img src="/OpenTone_Logo.jpg" alt="OpenTone Logo - Light Mode" className="h-10 object-contain" />}
        {toggleDarkMode && <DarkModeToggle isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />}
      </div>

      {/* Mode Toggle */}
      <div ref={modeToggleRef} className="h-16 px-6 flex items-center border-b border-gray-200 dark:border-dark-border flex-shrink-0 bg-white dark:bg-dark-card transition-colors duration-200">
        <Toggle leftOption="Chat" rightOption="Form" value={mode} onChange={value => setMode(value)} />
      </div>

      {/* Main content area with single unified scroll container */}
      <div className="flex-1 overflow-y-auto overscroll-contain min-h-0">
        {mode === 'chat' ? <div>
            {/* Input area */}
            <div ref={inputAreaRef} className="p-6 border-b border-gray-200 dark:border-dark-border transition-colors duration-200">
              {/* Intent Indicator */}
              {(headerText || bodyText) && <div className={`mb-6 px-4 py-3 rounded-md border text-sm flex items-center transition-colors duration-200 ${getIntentIndicatorStyles()}`} role="status">
                  {getIconComponent(detectedIntent)}
                  <span className="ml-2 font-medium tracking-tight">
                    Detected intent: {getIntentDisplayName()}
                  </span>
                </div>}

              {/* Header input */}
              <div className="mb-6">
                <label htmlFor="header-input" className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-3 tracking-tight transition-colors duration-200">
                  Header
                </label>
                <div className="relative">
                  <input type="text" id="header-input" ref={headerInputRef} placeholder="Enter notification title" value={headerText} onChange={handleHeaderTextChange} onKeyDown={handleHeaderKeyDown} onFocus={() => setIsHeaderInputFocused(true)} onBlur={() => setIsHeaderInputFocused(false)} className={`w-full py-3 px-4 ${headerText ? 'pr-10' : ''} rounded-lg border ${headerText.length >= headerCharLimit ? 'border-danger-400 focus:ring-danger-500' : 'border-gray-300 dark:border-dark-border focus:ring-primary-500'} focus:outline-none focus:ring-2 focus:border-transparent bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder:text-sm placeholder:text-gray-600 dark:placeholder:text-gray-400 transition-colors duration-200`} aria-describedby="header-helper-text header-char-counter" disabled={isSubmitting} spellCheck="true" maxLength={headerCharLimit} />
                  {/* Clear button - only shown when there's text or input is focused */}
                  {(headerText || isHeaderInputFocused) && <button type="button" onClick={clearHeaderText} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-full p-1 transition-colors duration-200" aria-label="Clear header text">
                      <XIcon size={16} />
                    </button>}
                </div>
                {/* Character counter */}
                <p id="header-char-counter" className={`mt-3 text-sm leading-5 ${getCharCounterStyles(headerText.length, headerCharLimit)}`} aria-live="polite">
                  Max {headerCharLimit} characters. {headerText.length} /{' '}
                  {headerCharLimit} used.
                </p>
                {/* Helper text */}
                <p className="mt-2 text-sm leading-5 text-gray-600 dark:text-gray-400 transition-colors duration-200" id="header-helper-text">
                  This will appear as the notification title.{' '}
                  <span className="info-icon text-sm leading-none inline-flex items-center cursor-pointer relative" onClick={e => showTooltip('header-tooltip', e)} onMouseEnter={e => showTooltip('header-tooltip', e)} onMouseLeave={hideTooltip} onKeyDown={e => handleIconKeyDown(e, 'header-tooltip')} tabIndex={0} role="button" aria-label="More information about the header" aria-expanded={activeTooltipId === 'header-tooltip'}>
                    ⓘ
                  </span>
                </p>
              </div>

              {/* Body textarea */}
              <div className="relative mb-2">
                <label htmlFor="body-input" className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-3 tracking-tight transition-colors duration-200">
                  Body
                </label>
                <div className="relative">
                  <textarea id="body-input" ref={bodyInputRef} placeholder="Enter notification description" rows={5} value={bodyText} onChange={handleBodyTextChange} onKeyDown={handleBodyKeyDown} onFocus={() => setIsBodyInputFocused(true)} onBlur={() => setIsBodyInputFocused(false)} className={`w-full py-3 px-4 pr-12 rounded-lg border ${bodyText.length >= bodyCharLimit ? 'border-danger-400 focus:ring-danger-500' : 'border-gray-300 dark:border-dark-border focus:ring-primary-500'} resize-none focus:outline-none focus:ring-2 focus:border-transparent bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder:text-sm placeholder:text-gray-600 dark:placeholder:text-gray-400 transition-colors duration-200`} aria-describedby="body-helper-text body-char-counter" disabled={isSubmitting} spellCheck="true" maxLength={bodyCharLimit}></textarea>
                  {/* Buttons container for microphone and clear - anchored to bottom right */}
                  <div className="absolute right-4 bottom-3 flex items-center space-x-1">
                    {/* Clear button - only shown when there's text or input is focused */}
                    {(bodyText || isBodyInputFocused) && <button type="button" onClick={clearBodyText} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-full p-1 transition-colors duration-200" aria-label="Clear body text">
                        <XIcon size={16} />
                      </button>}
                    {/* Microphone button inside input */}
                    <button className="text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 transition-colors p-1 rounded focus:outline-none focus:ring-2 focus:ring-primary-500" aria-label="Use microphone for voice input" disabled={isSubmitting} onClick={handleMicrophoneClick}>
                      <MicIcon size={20} className="text-primary-500 dark:text-primary-400" />
                    </button>
                  </div>
                </div>
                {/* Microphone permission banner */}
                {showMicPermissionBanner && <div ref={micBannerRef} className={`mt-3 w-full border rounded-lg p-3 bg-white dark:bg-gray-800 border-blue-300 dark:border-blue-400 ${micBannerShaking ? 'animate-shake' : ''} transition-colors duration-200`} role="status" aria-live="polite" onMouseEnter={handleMicBannerInteraction} onFocus={handleMicBannerInteraction} onKeyDown={handleMicBannerKeyDown} tabIndex={0}>
                    <div className="flex items-start">
                      <InfoIcon size={20} className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5 mr-3" />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 dark:text-slate-50">
                          OpenTone needs permission to use your microphone
                        </h4>
                        <p className="mt-1 text-sm text-gray-700 dark:text-slate-200">
                          Enable microphone access in your browser or device
                          settings to speak your message.
                        </p>
                      </div>
                      <button onClick={() => setShowMicPermissionBanner(false)} className="ml-3 flex-shrink-0 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 rounded p-1 transition-colors duration-200" aria-label="Dismiss notification">
                        <XIcon size={16} />
                      </button>
                    </div>
                  </div>}
                {/* Character counter */}
                <p id="body-char-counter" className={`mt-3 text-sm leading-5 ${getCharCounterStyles(bodyText.length, bodyCharLimit)}`} aria-live="polite">
                  Max {bodyCharLimit} characters. {bodyText.length} /{' '}
                  {bodyCharLimit} used.
                </p>
                {/* Helper text */}
                <p className="mt-2 text-sm leading-5 text-gray-600 dark:text-gray-400 transition-colors duration-200" id="body-helper-text">
                  The header and body will appear in the selected container.{' '}
                  <span className="info-icon text-sm leading-none inline-flex items-center cursor-pointer relative" onClick={e => showTooltip('body-tooltip', e)} onMouseEnter={e => showTooltip('body-tooltip', e)} onMouseLeave={hideTooltip} onKeyDown={e => handleIconKeyDown(e, 'body-tooltip')} tabIndex={0} role="button" aria-label="More information about the body" aria-expanded={activeTooltipId === 'body-tooltip'}>
                    ⓘ
                  </span>
                </p>
              </div>

              {/* Apply and Clear buttons */}
              <div className={`flex space-x-4 items-center mt-6 ${isMobile ? 'fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-dark-card border-t border-gray-200 dark:border-dark-border p-4 justify-end shadow-md transition-all duration-200' : ''}`}>
                <button onClick={() => {
              // Clear both input fields
              onHeaderChange('');
              onBodyChange('');
              // Focus the header input after clearing
              setTimeout(() => {
                if (headerInputRef.current) {
                  headerInputRef.current.focus();
                }
              }, 0);
            }} className="btn-outline inline-flex items-center px-5 py-2.5 rounded-md shadow-sm text-sm font-medium transition-colors duration-200" aria-label="Clear input fields">
                  Clear
                </button>
                <button onClick={handleSubmit} disabled={!headerText.trim() && !bodyText.trim() || isSubmitting} className="inline-flex items-center h-9 px-3 text-sm font-medium rounded-md bg-primary-gradient text-white hover:bg-blue-700 border border-transparent shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-400 dark:ring-offset-gray-900 transition-colors duration-200" aria-label="Apply message">
                  <CheckIcon size={16} className="mr-2" aria-hidden="true" />
                  {isSubmitting ? 'Applying...' : 'Apply'}
                </button>
              </div>
              {/* Add padding at the bottom when buttons are sticky on mobile */}
              {isMobile && <div className="h-16"></div>}
            </div>

            {/* Chat history section - hidden on mobile */}
            {!isMobile && <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 tracking-tight transition-colors duration-200">
                    Chat History
                  </h3>
                  {chatHistory.length > 0 && <button ref={clearAllButtonRef} onClick={handleClearAllConfirm} className="text-sm text-danger-600 dark:text-danger-400 hover:text-danger-800 dark:hover:text-danger-300 focus:outline-none focus:underline flex items-center font-medium transition-colors duration-200" aria-label="Clear all messages">
                      <TrashIcon size={14} className="mr-1" />
                      Clear All
                    </button>}
                </div>
                {/* Chat history list */}
                <div ref={chatHistoryRef} className="px-4 py-3 pr-2 space-y-5" aria-label="Chat history" onScroll={handleHistoryScroll}>
                  {chatHistory.length === 0 ? <div className="h-32 flex items-center justify-center text-gray-500 dark:text-gray-400 text-base transition-colors duration-200">
                      Applied messages will appear here
                    </div> : chatHistory.map(message => <div key={message.id} className="card p-4 relative group card-hover transition-all duration-200" aria-labelledby={`message-title-${message.id}`} onMouseEnter={() => handleMessageMouseEnter(message.id)} onMouseLeave={handleMessageMouseLeave} onFocus={() => handleMessageFocus(message.id)} onBlur={handleMessageBlur} tabIndex={0}>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <span className="mr-2">
                              {getIconComponent(message.icon)}
                            </span>
                            <h4 id={`message-title-${message.id}`} className="font-medium text-gray-900 dark:text-gray-100 tracking-tight transition-colors duration-200">
                              {message.headerText}
                            </h4>
                          </div>
                          <span className="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-200">
                            {message.timestamp}
                          </span>
                        </div>
                        {message.bodyText && message.bodyText !== message.headerText && <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap transition-colors duration-200">
                              {message.bodyText}
                            </p>}
                        {/* Delete message button */}
                        <button onClick={() => handleDeleteMessage(message.id)} className={`absolute top-2 right-2 p-1.5 rounded-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 shadow-sm hover:bg-gray-100 dark:hover:bg-gray-600 focus:bg-gray-100 dark:focus:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-danger-500 transition-all ${hoveredMessageId === message.id || focusedMessageId === message.id ? 'opacity-100' : 'opacity-0'}`} aria-label={`Delete message: ${message.headerText}`}>
                          <TrashIcon size={14} className="text-danger-500" />
                        </button>
                      </div>)}
                </div>
              </div>}

            {/* Scroll to bottom button - only shown when not on mobile */}
            {!isMobile && isScrolledUp && chatHistory.length > 0 && <button onClick={scrollToBottom} className="fixed bottom-4 right-4 p-2 rounded-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 shadow-md hover:bg-gray-100 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 z-10 transition-all duration-200 animate-fade-in" aria-label="Scroll to latest messages">
                <ArrowDownIcon size={16} className="text-gray-600 dark:text-gray-300" />
              </button>}
          </div> : <FormMode onMessageSubmit={onMessageSubmit} />}
      </div>

      {/* Success toast notification */}
      {showSuccessToast && <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 card bg-white dark:bg-dark-card text-gray-800 dark:text-gray-200 px-5 py-4 rounded-lg shadow-md flex items-center z-50 animate-fade-in transition-all duration-200" role="status" aria-live="polite" aria-atomic="true" onMouseEnter={handleToastInteraction} onFocus={handleToastInteraction} onKeyDown={handleToastKeyDown} tabIndex={0}>
          <CheckIcon size={18} className="text-success-500 mr-3" />
          <span className="mr-4 font-medium">
            Message applied successfully!
          </span>
          <div className="flex items-center">
            {onUndoLastMessage && <button ref={undoButtonRef} onClick={handleUndo} className="text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 text-sm font-medium flex items-center focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 rounded px-2 py-1 transition-colors duration-200 mr-2" aria-label="Undo last message">
                <UndoIcon size={14} className="mr-1" />
                Undo
              </button>}
            <button onClick={() => setShowSuccessToast(false)} className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-1 rounded p-1 transition-colors duration-200" aria-label="Dismiss notification">
              <XIcon size={16} />
            </button>
          </div>
        </div>}

      {/* Confirmation Modal for Clear All */}
      <ConfirmationModal isOpen={showClearConfirmation} onConfirm={handleClearAll} onCancel={handleCancelClear} title="Clear All Messages" message="Are you sure you want to clear all messages? This action cannot be undone." confirmText="Clear All" cancelText="Cancel" confirmButtonClass="bg-danger-600 hover:bg-danger-700 focus:ring-danger-500" />

      {/* Tooltip */}
      {isTooltipVisible && <div className="absolute z-50 p-3 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-w-xs text-sm text-gray-700 dark:text-gray-300 transition-colors duration-200" style={{
      top: `${tooltipPosition.top}px`,
      left: `${tooltipPosition.left}px`,
      width: '280px' // Fixed width for consistent positioning calculations
    }} onMouseEnter={() => setIsTooltipVisible(true)} onMouseLeave={hideTooltip} role="tooltip">
          {tooltipContent}
        </div>}
    </div>;
};
export default LeftPane;