import React, { useEffect, useState, useRef } from 'react';
import LeftPane from './components/LeftPane';
import MiddlePane from './components/MiddlePane';
import RightPane from './components/RightPane';
export function App() {
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [activePreview, setActivePreview] = useState('toast');
  // Left column resize state
  const [leftColumnWidth, setLeftColumnWidth] = useState(280); // Default width
  const [isResizing, setIsResizing] = useState(false);
  const resizeRef = useRef<HTMLDivElement>(null);
  // Right column resize state
  const [rightColumnWidth, setRightColumnWidth] = useState(300); // Default width
  const [isResizingRight, setIsResizingRight] = useState(false);
  const resizeRightRef = useRef<HTMLDivElement>(null);
  // Draft text state for real-time preview
  const [draftHeaderText, setDraftHeaderText] = useState('');
  const [draftBodyText, setDraftBodyText] = useState('');
  // Store last applied message for undo functionality
  const [lastAppliedMessage, setLastAppliedMessage] = useState({
    headerText: '',
    bodyText: ''
  });
  // Store chat history
  const [chatHistory, setChatHistory] = useState<{
    headerText: string;
    bodyText: string;
    timestamp: string;
    icon: 'success' | 'warning' | 'info' | 'error';
    id: string; // Added unique ID for each message
  }[]>([]);
  // Message metadata state for the current message
  const [messageMetadata, setMessageMetadata] = useState({
    recommendedContainer: 'toast',
    icon: 'success' as 'success' | 'warning' | 'info' | 'error',
    title: 'Message sent successfully!',
    content: 'Your message has been delivered.',
    details: '' // Remove timestamp from details
  });
  // Track whether container was manually selected
  const [manualContainerSelection, setManualContainerSelection] = useState(false);
  // Track applied accessibility fixes
  const [appliedFixes, setAppliedFixes] = useState<{
    [key: string]: string[];
  }>({
    toast: [],
    banner: [],
    modal: [],
    inline: []
  });
  // Mobile view state for responsive layout
  const [isMobileView, setIsMobileView] = useState(false);
  // Right panel visibility on mobile
  const [isRightPanelVisible, setIsRightPanelVisible] = useState(false);
  // Dark mode state - initialize from localStorage
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Check localStorage on component mount
    const savedTheme = localStorage.getItem('theme');
    // Return true if theme is 'dark' or not set (default to dark)
    return savedTheme !== 'light';
  });
  // Handle left column resize start
  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };
  // Handle right column resize start
  const handleRightResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizingRight(true);
  };
  // Handle left column resize move
  useEffect(() => {
    const handleResizeMove = (e: MouseEvent) => {
      if (!isResizing) return;
      // Calculate new width with constraints
      const newWidth = Math.max(240, Math.min(500, e.clientX));
      setLeftColumnWidth(newWidth);
    };
    const handleResizeEnd = () => {
      setIsResizing(false);
    };
    if (isResizing) {
      document.addEventListener('mousemove', handleResizeMove);
      document.addEventListener('mouseup', handleResizeEnd);
      // Add a resize cursor to the entire document during resize
      document.body.style.cursor = 'ew-resize';
      // Prevent text selection during resize
      document.body.style.userSelect = 'none';
    }
    return () => {
      document.removeEventListener('mousemove', handleResizeMove);
      document.removeEventListener('mouseup', handleResizeEnd);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing]);
  // Handle right column resize move
  useEffect(() => {
    const handleRightResizeMove = (e: MouseEvent) => {
      if (!isResizingRight) return;
      // Calculate new width with constraints
      // For right column, we calculate from the right edge of the window
      const windowWidth = window.innerWidth;
      const distanceFromRight = windowWidth - e.clientX;
      const newWidth = Math.max(240, Math.min(500, distanceFromRight));
      setRightColumnWidth(newWidth);
    };
    const handleRightResizeEnd = () => {
      setIsResizingRight(false);
    };
    if (isResizingRight) {
      document.addEventListener('mousemove', handleRightResizeMove);
      document.addEventListener('mouseup', handleRightResizeEnd);
      // Add a resize cursor to the entire document during resize
      document.body.style.cursor = 'ew-resize';
      // Prevent text selection during resize
      document.body.style.userSelect = 'none';
    }
    return () => {
      document.removeEventListener('mousemove', handleRightResizeMove);
      document.removeEventListener('mouseup', handleRightResizeEnd);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizingRight]);
  // Check for mobile view on mount and window resize
  useEffect(() => {
    const checkMobileView = () => {
      setIsMobileView(window.innerWidth < 768);
      // Auto-collapse sidebar on mobile
      if (window.innerWidth < 768) {
        setIsSidebarExpanded(false);
        setIsRightPanelVisible(false);
      } else {
        setIsSidebarExpanded(true);
      }
    };
    // Initial check
    checkMobileView();
    // Add resize listener
    window.addEventListener('resize', checkMobileView);
    // Cleanup
    return () => window.removeEventListener('resize', checkMobileView);
  }, []);
  // Toggle dark mode
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };
  // Apply dark mode class to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);
  // Reset manual selection when text inputs change significantly
  useEffect(() => {
    if (draftHeaderText || draftBodyText) {
      setManualContainerSelection(false);
    }
  }, [draftHeaderText, draftBodyText]);
  // Apply a fix to a specific preview type
  const applyFix = (previewType: string, fixId: string) => {
    setAppliedFixes(prev => ({
      ...prev,
      [previewType]: [...(prev[previewType] || []), fixId]
    }));
  };
  // Handle active preview change (manual container selection)
  const handlePreviewChange = (preview: string) => {
    setActivePreview(preview);
    setManualContainerSelection(true);
  };
  // Handle header text change
  const handleHeaderChange = (text: string) => {
    setDraftHeaderText(text);
    // Update preview in real-time
    updatePreview(text, draftBodyText);
  };
  // Handle body text change
  const handleBodyChange = (text: string) => {
    setDraftBodyText(text);
    // Update preview in real-time
    updatePreview(draftHeaderText, text);
  };
  // Update preview with draft text
  const updatePreview = (headerText: string, bodyText: string) => {
    setMessageMetadata(prev => ({
      ...prev,
      title: headerText || 'Message title',
      content: bodyText || 'Message content',
      details: '' // Remove timestamp from details
    }));
  };
  // Get recommended container based on intent
  const getRecommendedContainer = (intent: 'success' | 'warning' | 'info' | 'error'): 'toast' | 'banner' | 'modal' | 'inline' => {
    switch (intent) {
      case 'error':
        // Critical errors need forced focus
        return 'modal';
      case 'warning':
        // Warnings need high visibility
        return 'banner';
      case 'info':
        // Information is non-interruptive
        return 'inline';
      case 'success':
        // Success confirmations are transient
        return 'toast';
      default:
        // Fallback to toast if intent is unclear
        return 'toast';
    }
  };
  // Handle intent detection
  const handleIntentDetected = (intent: 'success' | 'warning' | 'info' | 'error') => {
    // Update the icon in message metadata
    setMessageMetadata(prev => ({
      ...prev,
      icon: intent,
      // Still update the recommended container for informational purposes
      // but don't automatically switch to it
      recommendedContainer: getRecommendedContainer(intent)
    }));
    // Removed automatic container switching
    // The UI will still show the recommendation but won't force the change
  };
  // Generate a unique ID for messages
  const generateMessageId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  };
  // Handle message submission from LeftPane
  const handleMessageSubmit = async (message: string, updatePreview = true, intent?: 'success' | 'warning' | 'info' | 'error') => {
    console.log('Processing message:', message, 'with intent:', intent);
    try {
      // Split the message into title and content if it contains a newline
      const messageParts = message.split('\n\n');
      const title = messageParts[0];
      const content = messageParts.length > 1 ? messageParts.slice(1).join('\n\n') : '';
      // If updatePreview is false, we're just updating the preview, not submitting
      if (!updatePreview) {
        setMessageMetadata({
          ...messageMetadata,
          title: title,
          content: content || title,
          details: '',
          // Use the provided intent if available, otherwise keep the current one
          icon: intent || messageMetadata.icon
        });
        return {
          success: true
        };
      }
      // Save current message for potential undo
      setLastAppliedMessage({
        headerText: draftHeaderText,
        bodyText: draftBodyText
      });
      // Final intent check before submission
      const finalIntent = messageMetadata.icon;
      // Use the currently selected container rather than the recommended one
      const finalContainer = activePreview;
      // Add message to chat history
      const now = new Date();
      const formattedTime = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      });
      setChatHistory(prev => [...prev, {
        headerText: title,
        bodyText: content || title,
        timestamp: formattedTime,
        icon: finalIntent,
        id: generateMessageId() // Add unique ID
      }]);
      // Update the preview with the header and body
      if (updatePreview) {
        setMessageMetadata({
          // Keep track of recommended container for information only
          recommendedContainer: getRecommendedContainer(finalIntent),
          icon: finalIntent,
          title: title,
          content: content || title,
          details: '' // Remove timestamp from details
        });
        // Don't change the active preview container
        // Keep user's selected container
      }
      // Clear draft texts after submission
      setDraftHeaderText('');
      setDraftBodyText('');
      // Reset manual selection after submission
      setManualContainerSelection(false);
      // Return a success response
      return {
        success: true,
        data: {
          recommendedContainer: getRecommendedContainer(finalIntent),
          icon: finalIntent,
          title: title,
          content: content || title,
          details: '' // Remove timestamp from details
        }
      };
    } catch (error) {
      console.error('Error processing message:', error);
      // Could show an error notification here
    }
  };
  // Restore last applied message (for undo functionality)
  const restoreLastMessage = () => {
    if (lastAppliedMessage.headerText || lastAppliedMessage.bodyText) {
      setDraftHeaderText(lastAppliedMessage.headerText);
      setDraftBodyText(lastAppliedMessage.bodyText);
      updatePreview(lastAppliedMessage.headerText, lastAppliedMessage.bodyText);
      // Reset manual selection on undo
      setManualContainerSelection(false);
    }
  };
  // Delete a single message from chat history
  const deleteMessage = (messageId: string) => {
    setChatHistory(prev => prev.filter(message => message.id !== messageId));
  };
  // Clear all messages from chat history
  const clearAllMessages = () => {
    setChatHistory([]);
  };
  // Toggle right panel visibility on mobile
  const toggleRightPanel = () => {
    setIsRightPanelVisible(!isRightPanelVisible);
  };
  return <div className="flex flex-col md:flex-row w-full h-screen bg-gray-50 dark:bg-dark-bg overflow-hidden flex-nowrap font-sans transition-colors duration-200">
      {/* Left column - resizable width */}
      <div className={`${isMobileView ? 'w-full' : 'flex-shrink-0'} h-full md:h-auto overflow-hidden flex flex-col`} style={{
      width: isMobileView ? '100%' : `${leftColumnWidth}px`
    }}>
        <LeftPane onMessageSubmit={handleMessageSubmit} onHeaderChange={handleHeaderChange} onBodyChange={handleBodyChange} headerText={draftHeaderText} bodyText={draftBodyText} onUndoLastMessage={restoreLastMessage} chatHistory={chatHistory} onIntentDetected={handleIntentDetected} onDeleteMessage={deleteMessage} onClearAllMessages={clearAllMessages} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      </div>
      {/* Left column resize handle */}
      {!isMobileView && <div ref={resizeRef} className="w-1 cursor-ew-resize bg-gray-200 dark:bg-gray-700 hover:bg-blue-400 dark:hover:bg-blue-600 active:bg-blue-500 dark:active:bg-blue-500 transition-colors" onMouseDown={handleResizeStart} title="Drag to resize"></div>}
      {/* Middle column - flexible with minimum width */}
      <div className={`${isMobileView ? 'w-full' : 'flex-grow min-w-[350px]'} h-full md:h-auto overflow-hidden flex flex-col`}>
        <MiddlePane activePreview={activePreview} setActivePreview={handlePreviewChange} appliedFixes={appliedFixes} messageMetadata={messageMetadata} manualContainerSelection={manualContainerSelection} showContainerRecommendation={true} isMobileView={isMobileView} onToggleRightPanel={toggleRightPanel} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      </div>
      {/* Right column resize handle - only show when expanded */}
      {!isMobileView && isSidebarExpanded && <div ref={resizeRightRef} className="w-1 cursor-ew-resize bg-gray-200 dark:bg-gray-700 hover:bg-blue-400 dark:hover:bg-blue-600 active:bg-blue-500 dark:active:bg-blue-500 transition-colors" onMouseDown={handleRightResizeStart} title="Drag to resize"></div>}
      {/* Right column - fixed width when expanded, collapsed to edge when not */}
      <div className={`
          ${isMobileView ? isRightPanelVisible ? 'block' : 'hidden' : 'block'} 
          ${isMobileView ? 'w-full' : 'flex-shrink-0'} 
          h-full md:h-auto overflow-hidden flex flex-col
          ${isMobileView && isRightPanelVisible ? 'fixed inset-0 z-50 bg-white dark:bg-dark-bg' : ''}
        `} style={{
      width: isMobileView ? '100%' : isSidebarExpanded ? `${rightColumnWidth}px` : '48px',
      marginLeft: isMobileView || isSidebarExpanded ? '0' : 'auto' // Push to right edge when collapsed
    }}>
        <RightPane isExpanded={isSidebarExpanded} onToggleExpand={() => setIsSidebarExpanded(!isSidebarExpanded)} activePreview={activePreview} appliedFixes={appliedFixes} onApplyFix={applyFix} isMobileView={isMobileView} onClose={isMobileView ? toggleRightPanel : undefined} isDarkMode={isDarkMode} />
      </div>
    </div>;
}