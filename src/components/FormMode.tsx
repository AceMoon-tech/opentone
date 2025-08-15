import React, { useEffect, useState, useRef } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, CheckIcon, AlertTriangleIcon, InfoIcon, XCircleIcon, XIcon } from 'lucide-react';
interface FormModeProps {
  onMessageSubmit: (message: string, updatePreview?: boolean) => Promise<any>;
}
const FormMode: React.FC<FormModeProps> = ({
  onMessageSubmit
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;
  // Form state
  const [messageContext, setMessageContext] = useState({
    intent: 'success' as 'success' | 'warning' | 'info' | 'error',
    title: '',
    body: '',
    urgency: 'medium',
    audience: 'all'
  });
  // Add accessibility options state initialization
  const [accessibilityOptions, setAccessibilityOptions] = useState({
    highContrast: false,
    screenReader: false,
    keyboardNavigation: false,
    reducedMotion: false
  });
  // Handle intent change with real-time preview update
  const handleIntentChange = (intent: 'success' | 'warning' | 'info' | 'error') => {
    setMessageContext(prev => ({
      ...prev,
      intent: intent
    }));
    // Format the message with both title and body for the preview update
    const formattedMessage = messageContext.body.trim() ? `${messageContext.title.trim()}\n\n${messageContext.body.trim()}` : messageContext.title.trim();
    // Update the preview in real-time with the new intent
    onMessageSubmit(formattedMessage, false, intent);
  };
  // Add handleTitleChange function
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setMessageContext(prev => ({
      ...prev,
      title: newTitle
    }));
    // Format the message with both title and body for the preview update
    const formattedMessage = messageContext.body.trim() ? `${newTitle.trim()}\n\n${messageContext.body.trim()}` : newTitle.trim();
    // Update the preview in real-time
    onMessageSubmit(formattedMessage, false, messageContext.intent);
  };
  // Add handleBodyChange function
  const handleBodyChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newBody = e.target.value;
    setMessageContext(prev => ({
      ...prev,
      body: newBody
    }));
    // Format the message with both title and body for the preview update
    const formattedMessage = newBody.trim() ? `${messageContext.title.trim()}\n\n${newBody.trim()}` : messageContext.title.trim();
    // Update the preview in real-time
    onMessageSubmit(formattedMessage, false, messageContext.intent);
  };
  // Input focus states
  const [isTitleInputFocused, setIsTitleInputFocused] = useState(false);
  const [isBodyInputFocused, setIsBodyInputFocused] = useState(false);
  // Ref for the sticky header to measure its height
  const stepHeaderRef = useRef<HTMLDivElement>(null);
  const contentWrapperRef = useRef<HTMLDivElement>(null);
  // Measure header height and set CSS variable on mount and resize
  useEffect(() => {
    const updateHeaderHeight = () => {
      if (stepHeaderRef.current && contentWrapperRef.current) {
        const headerHeight = stepHeaderRef.current.offsetHeight;
        document.documentElement.style.setProperty('--form-header-h', `${headerHeight}px`);
      }
    };
    // Initial measurement
    updateHeaderHeight();
    // Update on window resize
    window.addEventListener('resize', updateHeaderHeight);
    // Cleanup
    return () => {
      window.removeEventListener('resize', updateHeaderHeight);
    };
  }, []);
  // Dev mode outline for scroll containers (development only)
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') {
      const scrollContainers = document.querySelectorAll('.overflow-y-auto');
      scrollContainers.forEach(container => {
        // Add temporary outline for visual debugging
        ;
        (container as HTMLElement).style.outline = '2px dashed rgba(255, 0, 0, 0.5)';
        // Remove outline after 3 seconds
        setTimeout(() => {
          ;
          (container as HTMLElement).style.outline = '';
        }, 3000);
      });
    }
  }, []);
  // Go to next step
  const goToNextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };
  // Go to previous step
  const goToPreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };
  // Handle form submission
  const handleSubmit = async () => {
    // Construct message from form data
    const message = `${messageContext.title}\n\n${messageContext.body}`;
    try {
      await onMessageSubmit(message, true);
      // Reset form after successful submission
      setCurrentStep(1);
      setMessageContext({
        intent: 'success',
        title: '',
        body: '',
        urgency: 'medium',
        audience: 'all'
      });
      setAccessibilityOptions({
        highContrast: false,
        screenReader: false,
        keyboardNavigation: false,
        reducedMotion: false
      });
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };
  // Clear message title
  const clearMessageTitle = () => {
    setMessageContext({
      ...messageContext,
      title: ''
    });
    // Focus the title input after clearing
    const titleInput = document.getElementById('message-title');
    if (titleInput) {
      titleInput.focus();
    }
  };
  // Clear message body
  const clearMessageBody = () => {
    setMessageContext({
      ...messageContext,
      body: ''
    });
    // Focus the body input after clearing
    const bodyInput = document.getElementById('message-body');
    if (bodyInput) {
      bodyInput.focus();
    }
  };
  // Render content based on current step
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <div className="p-6 overflow-y-auto">
            <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">
              Message Context
            </h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Message Intent
                </label>
                <div className="grid grid-cols-4 gap-2 sm:flex sm:justify-center sm:gap-4 lg:grid lg:grid-cols-1 lg:gap-4">
                  <button type="button" onClick={() => handleIntentChange('success')} className={`relative flex items-center justify-center lg:justify-start h-12 w-full overflow-visible min-w-0 rounded-md border 
                      ${messageContext.intent === 'success' ? 'border-green-500 dark:border-green-500 ring-2 ring-offset-2 ring-green-500 dark:ring-offset-gray-900 lg:ring-0 lg:bg-green-50 dark:lg:bg-green-900/30 shadow-md dark:shadow-none' : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm dark:shadow-none'} 
                      lg:p-4 lg:bg-white lg:dark:bg-gray-800 lg:border-gray-300 lg:dark:border-gray-600 
                      focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-900`} aria-label="Success" role="radio" aria-checked={messageContext.intent === 'success'}>
                    <CheckIcon size={20} className="text-green-500 lg:mr-3 lg:flex-shrink-0" />
                    <div className="sr-only lg:not-sr-only lg:block lg:text-left">
                      <div className="font-medium text-gray-900 dark:text-gray-100 break-words text-pretty">
                        Success
                      </div>
                      <div className="hidden lg:block text-sm text-gray-500 dark:text-gray-400 break-words text-pretty">
                        Confirmation messages
                      </div>
                    </div>
                  </button>
                  <button type="button" onClick={() => handleIntentChange('error')} className={`relative flex items-center justify-center lg:justify-start h-12 w-full overflow-visible min-w-0 rounded-md border 
                      ${messageContext.intent === 'error' ? 'border-red-500 dark:border-red-500 ring-2 ring-offset-2 ring-red-500 dark:ring-offset-gray-900 lg:ring-0 lg:bg-red-50 dark:lg:bg-red-900/30 shadow-md dark:shadow-none' : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm dark:shadow-none'} 
                      lg:p-4 lg:bg-white lg:dark:bg-gray-800 lg:border-gray-300 lg:dark:border-gray-600 
                      focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-gray-900`} aria-label="Error" role="radio" aria-checked={messageContext.intent === 'error'}>
                    <XCircleIcon size={20} className="text-red-500 lg:mr-3 lg:flex-shrink-0" />
                    <div className="sr-only lg:not-sr-only lg:block lg:text-left">
                      <div className="font-medium text-gray-900 dark:text-gray-100 break-words text-pretty">
                        Error
                      </div>
                      <div className="hidden lg:block text-sm text-gray-500 dark:text-gray-400 break-words text-pretty">
                        Problem notifications
                      </div>
                    </div>
                  </button>
                  <button type="button" onClick={() => handleIntentChange('warning')} className={`relative flex items-center justify-center lg:justify-start h-12 w-full overflow-visible min-w-0 rounded-md border 
                      ${messageContext.intent === 'warning' ? 'border-yellow-500 dark:border-yellow-500 ring-2 ring-offset-2 ring-yellow-500 dark:ring-offset-gray-900 lg:ring-0 lg:bg-yellow-50 dark:lg:bg-yellow-900/30 shadow-md dark:shadow-none' : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm dark:shadow-none'} 
                      lg:p-4 lg:bg-white lg:dark:bg-gray-800 lg:border-gray-300 lg:dark:border-gray-600 
                      focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 dark:focus:ring-offset-gray-900`} aria-label="Warning" role="radio" aria-checked={messageContext.intent === 'warning'}>
                    <AlertTriangleIcon size={20} className="text-yellow-500 lg:mr-3 lg:flex-shrink-0" />
                    <div className="sr-only lg:not-sr-only lg:block lg:text-left">
                      <div className="font-medium text-gray-900 dark:text-gray-100 break-words text-pretty">
                        Warning
                      </div>
                      <div className="hidden lg:block text-sm text-gray-500 dark:text-gray-400 break-words text-pretty">
                        Caution alerts
                      </div>
                    </div>
                  </button>
                  <button type="button" onClick={() => handleIntentChange('info')} className={`relative flex items-center justify-center lg:justify-start h-12 w-full overflow-visible min-w-0 rounded-md border 
                      ${messageContext.intent === 'info' ? 'border-blue-500 dark:border-blue-500 ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-gray-900 lg:ring-0 lg:bg-blue-50 dark:lg:bg-blue-900/30 shadow-md dark:shadow-none' : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm dark:shadow-none'} 
                      lg:p-4 lg:bg-white lg:dark:bg-gray-800 lg:border-gray-300 lg:dark:border-gray-600 
                      focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900`} aria-label="Information" role="radio" aria-checked={messageContext.intent === 'info'}>
                    <InfoIcon size={20} className="text-blue-500 lg:mr-3 lg:flex-shrink-0" />
                    <div className="sr-only lg:not-sr-only lg:block lg:text-left">
                      <div className="font-medium text-gray-900 dark:text-gray-100 break-words text-pretty">
                        Information
                      </div>
                      <div className="hidden lg:block text-sm text-gray-500 dark:text-gray-400 break-words text-pretty">
                        Neutral notices
                      </div>
                    </div>
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="message-title" className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Message Title
                </label>
                <div className="relative">
                  <input type="text" id="message-title" value={messageContext.title} onChange={handleTitleChange} onFocus={() => setIsTitleInputFocused(true)} onBlur={() => setIsTitleInputFocused(false)} className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-lg focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-400 focus:border-transparent bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder:text-sm placeholder:text-gray-600 dark:placeholder:text-gray-400" placeholder="Enter message title" />
                  {/* Clear button - only shown when there's text or input is focused */}
                  {(messageContext.title || isTitleInputFocused) && <button type="button" onClick={clearMessageTitle} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-full p-1 transition-colors duration-200" aria-label="Clear message title">
                      <XIcon size={16} />
                    </button>}
                </div>
              </div>
              <div>
                <label htmlFor="message-body" className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Message Body
                </label>
                <div className="relative">
                  <textarea id="message-body" value={messageContext.body} onChange={handleBodyChange} onFocus={() => setIsBodyInputFocused(true)} onBlur={() => setIsBodyInputFocused(false)} className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-lg focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-400 focus:border-transparent bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder:text-sm placeholder:text-gray-600 dark:placeholder:text-gray-400 min-h-[100px]" placeholder="Enter message content" />
                  {/* Clear button - moved to bottom right */}
                  {(messageContext.body || isBodyInputFocused) && <button type="button" onClick={clearMessageBody} className="absolute right-3 bottom-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-full p-1 transition-colors duration-200" aria-label="Clear message body">
                      <XIcon size={16} />
                    </button>}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label htmlFor="urgency" className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Urgency Level
                  </label>
                  <div className="relative">
                    <select id="urgency" value={messageContext.urgency} onChange={e => setMessageContext({
                    ...messageContext,
                    urgency: e.target.value
                  })} className="w-full p-3 pr-12 border border-gray-300 dark:border-dark-border rounded-lg focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-400 focus:border-transparent bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm appearance-none">
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 dark:text-gray-400">
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"></path>
                      </svg>
                    </div>
                  </div>
                </div>
                <div>
                  <label htmlFor="audience" className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Target Audience
                  </label>
                  <div className="relative">
                    <select id="audience" value={messageContext.audience} onChange={e => setMessageContext({
                    ...messageContext,
                    audience: e.target.value
                  })} className="w-full p-3 pr-12 border border-gray-300 dark:border-dark-border rounded-lg focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-400 focus:border-transparent bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm appearance-none">
                      <option value="all">All Users</option>
                      <option value="admins">Administrators</option>
                      <option value="new">New Users</option>
                      <option value="returning">Returning Users</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 dark:text-gray-400">
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"></path>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>;
      case 2:
        return <div className="p-6 overflow-y-auto">
            <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">
              Accessibility Requirements
            </h2>
            <div className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
                <div className="flex">
                  <InfoIcon size={20} className="text-blue-500 mr-3 flex-shrink-0" />
                  <p className="text-sm text-blue-800 dark:text-blue-200 break-words text-pretty">
                    Select accessibility options to ensure your message is
                    properly optimized for all users.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center justify-between p-4 border border-gray-300 dark:border-gray-600 rounded-lg overflow-visible">
                  <div className="min-w-0">
                    <h3 className="font-medium text-gray-900 dark:text-gray-100 break-words text-pretty">
                      High Contrast Mode
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 break-words text-pretty">
                      Enhance visual contrast for better readability
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 ml-3">
                    <input type="checkbox" className="sr-only peer" checked={accessibilityOptions.highContrast} onChange={() => setAccessibilityOptions({
                    ...accessibilityOptions,
                    highContrast: !accessibilityOptions.highContrast
                  })} />
                    <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between p-4 border border-gray-300 dark:border-gray-600 rounded-lg overflow-visible">
                  <div className="min-w-0">
                    <h3 className="font-medium text-gray-900 dark:text-gray-100 break-words text-pretty">
                      Screen Reader Optimization
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 break-words text-pretty">
                      Improve compatibility with assistive technologies
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 ml-3">
                    <input type="checkbox" className="sr-only peer" checked={accessibilityOptions.screenReader} onChange={() => setAccessibilityOptions({
                    ...accessibilityOptions,
                    screenReader: !accessibilityOptions.screenReader
                  })} />
                    <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between p-4 border border-gray-300 dark:border-gray-600 rounded-lg overflow-visible">
                  <div className="min-w-0">
                    <h3 className="font-medium text-gray-900 dark:text-gray-100 break-words text-pretty">
                      Keyboard Navigation
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 break-words text-pretty">
                      Optimize for keyboard-only users
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 ml-3">
                    <input type="checkbox" className="sr-only peer" checked={accessibilityOptions.keyboardNavigation} onChange={() => setAccessibilityOptions({
                    ...accessibilityOptions,
                    keyboardNavigation: !accessibilityOptions.keyboardNavigation
                  })} />
                    <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between p-4 border border-gray-300 dark:border-gray-600 rounded-lg overflow-visible">
                  <div className="min-w-0">
                    <h3 className="font-medium text-gray-900 dark:text-gray-100 break-words text-pretty">
                      Reduced Motion
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 break-words text-pretty">
                      Minimize animations for users with vestibular disorders
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 ml-3">
                    <input type="checkbox" className="sr-only peer" checked={accessibilityOptions.reducedMotion} onChange={() => setAccessibilityOptions({
                    ...accessibilityOptions,
                    reducedMotion: !accessibilityOptions.reducedMotion
                  })} />
                    <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>;
      case 3:
        return <div className="p-6 overflow-y-auto">
            <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">
              Review & Export
            </h2>
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-6 shadow-sm overflow-visible">
                <div className="flex items-start mb-4">
                  {messageContext.intent === 'success' && <CheckIcon size={24} className="text-green-500 mr-3 flex-shrink-0" />}
                  {messageContext.intent === 'warning' && <AlertTriangleIcon size={24} className="text-yellow-500 mr-3 flex-shrink-0" />}
                  {messageContext.intent === 'info' && <InfoIcon size={24} className="text-blue-500 mr-3 flex-shrink-0" />}
                  {messageContext.intent === 'error' && <XCircleIcon size={24} className="text-red-500 mr-3 flex-shrink-0" />}
                  <div className="min-w-0">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 break-words text-pretty">
                      {messageContext.title || 'Untitled Message'}
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300 mt-1 break-words text-pretty">
                      {messageContext.body || 'No content provided'}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 mt-6 text-sm">
                  <div>
                    <span className="block text-gray-500 dark:text-gray-400">
                      Intent
                    </span>
                    <span className="block text-gray-900 dark:text-gray-100 font-medium mt-1 capitalize break-words text-pretty">
                      {messageContext.intent}
                    </span>
                  </div>
                  <div>
                    <span className="block text-gray-500 dark:text-gray-400">
                      Urgency
                    </span>
                    <span className="block text-gray-900 dark:text-gray-100 font-medium mt-1 capitalize break-words text-pretty">
                      {messageContext.urgency}
                    </span>
                  </div>
                  <div>
                    <span className="block text-gray-500 dark:text-gray-400">
                      Audience
                    </span>
                    <span className="block text-gray-900 dark:text-gray-100 font-medium mt-1 capitalize break-words text-pretty">
                      {messageContext.audience.replace('-', ' ')}
                    </span>
                  </div>
                  <div>
                    <span className="block text-gray-500 dark:text-gray-400">
                      Accessibility
                    </span>
                    <span className="block text-gray-900 dark:text-gray-100 font-medium mt-1 break-words text-pretty">
                      {Object.entries(accessibilityOptions).filter(([_, value]) => value).length}{' '}
                      options enabled
                    </span>
                  </div>
                </div>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 overflow-visible">
                <div className="flex">
                  <InfoIcon size={20} className="text-blue-500 mr-3 flex-shrink-0" />
                  <p className="text-sm text-blue-800 dark:text-blue-200 break-words text-pretty">
                    Click "Apply" to generate your message with the selected
                    settings. You can make changes to your message in the Chat
                    view after applying.
                  </p>
                </div>
              </div>
            </div>
          </div>;
      default:
        return null;
    }
  };
  return <div className="h-full flex flex-col min-h-0">
      {/* Progress indicator - sticky header with ID for measurement */}
      <div id="stepHeader" ref={stepHeaderRef} className="sticky top-0 z-10 h-16 bg-gray-50 dark:bg-gray-800 px-6 flex items-center justify-center border-b border-gray-200 dark:border-gray-700 flex-shrink-0 transition-colors duration-200">
        <div className="w-full">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-500 dark:text-slate-300">
              Step {currentStep} of {totalSteps}
            </span>
            <span className="text-sm font-medium text-gray-700 dark:text-slate-50">
              {currentStep === 1 ? 'Message Context' : currentStep === 2 ? 'Accessibility Requirements' : 'Review & Export'}
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <div className="bg-indigo-600 dark:bg-indigo-500 h-2.5 rounded-full transition-all duration-300" style={{
            width: `${currentStep / totalSteps * 100}%`
          }}></div>
          </div>
        </div>
      </div>

      {/* Form content with proper scrolling */}
      <div ref={contentWrapperRef} className="flex-1 min-h-0 overflow-y-auto" style={{
      height: `calc(100% - var(--form-header-h, 64px) - 64px)` // Subtract header and footer heights
    }}>
        {renderStepContent()}
      </div>

      {/* Navigation buttons - sticky at bottom */}
      <div className="fixed md:sticky bottom-0 left-0 right-0 z-50 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex justify-between flex-shrink-0 transition-colors duration-200">
        {currentStep > 1 ? <button onClick={goToPreviousStep} className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-slate-50 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 dark:focus:ring-offset-gray-800 transition-colors duration-200">
              <ChevronLeftIcon size={16} className="mr-2" />
              Back
            </button> : <div></div> // Empty div to maintain layout
      }
        {currentStep < totalSteps ? <button onClick={goToNextStep} className="inline-flex items-center h-9 px-3 text-sm font-medium rounded-md bg-primary-gradient text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:focus:ring-primary-400 dark:ring-offset-gray-900 transition-colors duration-200">
            Next
            <ChevronRightIcon size={16} className="ml-2" />
          </button> : <button onClick={handleSubmit} className="inline-flex items-center h-9 px-3 text-sm font-medium rounded-md bg-primary-gradient text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:focus:ring-primary-400 dark:ring-offset-gray-900 transition-colors duration-200">
            Apply
            <CheckIcon size={16} className="ml-2" />
          </button>}
      </div>
    </div>;
};
export default FormMode;