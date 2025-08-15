import React, { useEffect, useState, useLayoutEffect, createElement } from 'react';
import PreviewTabs from './shared/PreviewTabs';
import MessageContent, { MessageMetadata } from './shared/MessageContent';
import ExportPanel from './shared/ExportPanel';
import Notification from './shared/Notification';
import DarkModeToggle from './shared/DarkModeToggle';
import { CheckCircleIcon, AlertCircleIcon, InfoIcon, XCircleIcon, XIcon, ImageIcon, CheckIcon, ArrowRightIcon, SlidersIcon } from 'lucide-react';
// Add temporary debug styles
const debugStyles = `
  [data-tab-content] { outline: 2px solid #22d3ee; }
  [data-preview-panel] { outline: 1px dashed #94a3b8; }
`;
interface MiddlePaneProps {
  activePreview: string;
  setActivePreview: (preview: string) => void;
  appliedFixes: {
    [key: string]: string[];
  };
  messageMetadata: MessageMetadata;
  manualContainerSelection?: boolean;
  showContainerRecommendation?: boolean;
  isMobileView?: boolean;
  onToggleRightPanel?: () => void;
  isDarkMode?: boolean;
  toggleDarkMode?: () => void;
}
const MiddlePane: React.FC<MiddlePaneProps> = ({
  activePreview,
  setActivePreview,
  appliedFixes,
  messageMetadata,
  manualContainerSelection = false,
  showContainerRecommendation = true,
  isMobileView = false,
  onToggleRightPanel,
  isDarkMode = false,
  toggleDarkMode
}) => {
  // Notification state
  const [notification, setNotification] = useState({
    message: '',
    type: 'success' as 'success' | 'error' | 'info',
    isVisible: false
  });
  // SVG download feedback state
  const [svgDownloadFeedback, setSvgDownloadFeedback] = useState(false);
  // Add debug styles to document head
  useEffect(() => {
    const styleEl = document.createElement('style');
    styleEl.innerHTML = debugStyles;
    document.head.appendChild(styleEl);
    return () => {
      document.head.removeChild(styleEl);
    };
  }, []);
  // Debug logging for preview panel elements
  useEffect(() => {
    if (isMobileView) {
      setTimeout(() => {
        // Log preview panel
        const previewPanel = document.querySelector('[data-preview-panel]');
        if (previewPanel) {
          const previewStyles = window.getComputedStyle(previewPanel);
          console.group('Preview Panel Debug');
          console.log('Preview Panel DOM path:', getNodePath(previewPanel));
          console.log('Display:', previewStyles.display);
          console.log('Height:', previewStyles.height);
          console.log('Min-height:', previewStyles.minHeight);
          console.log('Element:', previewPanel);
        }
        // Log tab header
        const tabHeader = document.querySelector('[data-tab-header]');
        if (tabHeader) {
          const headerStyles = window.getComputedStyle(tabHeader);
          console.group('Tab Header Debug');
          console.log('Tab Header DOM path:', getNodePath(tabHeader));
          console.log('Height:', headerStyles.height);
          console.log('Position:', headerStyles.position);
          console.log('Z-index:', headerStyles.zIndex);
          console.log('Element:', tabHeader);
          console.groupEnd();
        }
        // Log tab content
        const tabContent = document.querySelector('[data-tab-content]');
        if (tabContent) {
          const contentStyles = window.getComputedStyle(tabContent);
          const clientHeight = (tabContent as HTMLElement).clientHeight;
          const scrollHeight = (tabContent as HTMLElement).scrollHeight;
          console.group('Tab Content Debug');
          console.log('Tab Content DOM path:', getNodePath(tabContent));
          console.log('Overflow:', contentStyles.overflow);
          console.log('Overflow-y:', contentStyles.overflowY);
          console.log('Max-height:', contentStyles.maxHeight);
          console.log('Height:', contentStyles.height);
          console.log('Client height:', clientHeight);
          console.log('Scroll height:', scrollHeight);
          console.log('Is scrollable:', scrollHeight > clientHeight ? 'YES' : 'NO');
          console.log('Element:', tabContent);
          console.groupEnd();
        }
        console.groupEnd();
      }, 500); // Short delay to ensure elements are rendered
    }
  }, [isMobileView, activePreview]);
  // Helper function to get DOM path
  const getNodePath = (node: Element): string => {
    const path = [];
    let current = node;
    while (current && current !== document.body) {
      let selector = current.nodeName.toLowerCase();
      if (current.id) {
        selector += `#${current.id}`;
      } else {
        let sibling = current;
        let siblingIndex = 1;
        while (sibling.previousElementSibling) {
          sibling = sibling.previousElementSibling;
          siblingIndex++;
        }
        selector += `:nth-child(${siblingIndex})`;
      }
      path.unshift(selector);
      current = current.parentElement as Element;
    }
    return path.join(' > ');
  };
  // Measure tab header height for mobile scrolling - using useLayoutEffect for synchronous measurement
  useLayoutEffect(() => {
    if (isMobileView) {
      const updateTabHeaderHeight = () => {
        const previewPanel = document.querySelector('[data-preview-panel]');
        const tabHeaderEl = document.querySelector('[data-tab-header]');
        if (tabHeaderEl && previewPanel) {
          const tabHeaderHeight = tabHeaderEl.clientHeight;
          (previewPanel as HTMLElement).style.setProperty('--tab-header-h', `${tabHeaderHeight}px`);
          console.log('Set tab header height:', tabHeaderHeight);
        }
      };
      // Initial measurement
      updateTabHeaderHeight();
      // Update on resize
      window.addEventListener('resize', updateTabHeaderHeight);
      return () => {
        window.removeEventListener('resize', updateTabHeaderHeight);
      };
    }
  }, [isMobileView, activePreview]);
  // Measure header heights and set CSS variables
  useEffect(() => {
    const headerEl = document.querySelector('.middle-pane-header');
    const recommendationEl = document.querySelector('.recommendation-banner');
    if (headerEl) {
      const headerHeight = headerEl.clientHeight;
      document.documentElement.style.setProperty('--middle-header-h', `${headerHeight}px`);
      // Also set app-header-h for the tab content height calculation
      document.documentElement.style.setProperty('--app-header-h', `${headerHeight}px`);
    }
    if (recommendationEl) {
      const recommendationHeight = recommendationEl.clientHeight;
      document.documentElement.style.setProperty('--recommendation-h', `${recommendationHeight}px`);
    }
    // Re-measure on resize
    const handleResize = () => {
      if (headerEl) {
        const headerHeight = headerEl.clientHeight;
        document.documentElement.style.setProperty('--middle-header-h', `${headerHeight}px`);
        document.documentElement.style.setProperty('--app-header-h', `${headerHeight}px`);
      }
      if (recommendationEl) {
        const recommendationHeight = recommendationEl.clientHeight;
        document.documentElement.style.setProperty('--recommendation-h', `${recommendationHeight}px`);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [showContainerRecommendation, messageMetadata.recommendedContainer, activePreview]);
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
  // Show notification function
  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setNotification({
      message,
      type,
      isVisible: true
    });
  };
  // Close notification function
  const closeNotification = () => {
    setNotification(prev => ({
      ...prev,
      isVisible: false
    }));
  };
  // Check if a specific fix has been applied
  const isFixApplied = (fixId: string) => appliedFixes[activePreview]?.includes(fixId);
  // Get enhanced contrast class if the fix is applied
  const getContrastClass = (baseClass: string, enhancedClass: string, fixId: string) => isFixApplied(fixId) ? enhancedClass : baseClass;
  // Generate SVG for the current preview
  const generateSVG = () => {
    // Define SVG dimensions based on preview type
    let width = 320;
    let height = 160;
    if (activePreview === 'modal') {
      width = 400;
      height = 300;
    } else if (activePreview === 'inline') {
      width = 380;
      height = 200;
    }
    // Define SVG styles based on message type
    const iconColor = messageMetadata.icon === 'success' ? '#10B981' : messageMetadata.icon === 'warning' ? '#F59E0B' : messageMetadata.icon === 'info' ? '#3B82F6' : '#EF4444';
    const bgColor = messageMetadata.icon === 'success' ? '#D1FAE5' : messageMetadata.icon === 'warning' ? '#FEF3C7' : messageMetadata.icon === 'info' ? '#DBEAFE' : '#FEE2E2';
    const textColor = messageMetadata.icon === 'success' ? '#065F46' : messageMetadata.icon === 'warning' ? '#92400E' : messageMetadata.icon === 'info' ? '#1E40AF' : '#991B1B';
    // Define icon paths based on message type
    let iconPath = '';
    if (messageMetadata.icon === 'success') {
      iconPath = 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
    } else if (messageMetadata.icon === 'warning') {
      iconPath = 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z';
    } else if (messageMetadata.icon === 'info') {
      iconPath = 'M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z';
    } else {
      // error
      iconPath = 'M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
    }
    // Build SVG based on preview type
    let svgContent = '';
    switch (activePreview) {
      case 'toast':
        svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.2"/>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" rx="8" ry="8" fill="white" filter="url(#shadow)"/>
  <g transform="translate(24, 32)">
    <circle cx="12" cy="12" r="12" fill="${bgColor}"/>
    <path d="${iconPath}" stroke="${iconColor}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <g transform="translate(36, 0)">
      ${messageMetadata.title ? `<text x="0" y="4" font-family="system-ui, sans-serif" font-size="14" font-weight="500" fill="#111827">${messageMetadata.title}</text>` : ''}
      <p className="mt-1 text-sm text-gray-700 dark:text-slate-300 transition-colors duration-200 whitespace-normal break-words overflow-visible" id="toast-content" style={{maxWidth: '320px'}}>
        {messageMetadata.content}
      </p>
      ${messageMetadata.details ? `<text x="0" y="${messageMetadata.title ? '44' : '24'}" font-family="system-ui, sans-serif" font-size="12" fill="#9CA3AF">${messageMetadata.details}</text>` : ''}
    </g>
    ${isFixApplied('toast-dismiss-button') ? `<g transform="translate(${width - 60}, 0)">
          <circle cx="12" cy="12" r="10" fill="#F3F4F6"/>
          <path d="M9 9l6 6m0-6l-6 6" stroke="#6B7280" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>` : ''}
  </g>
</svg>`;
        break;
      case 'banner':
        svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect x="0" y="0" width="${width}" height="${height}" rx="0" ry="0" fill="${bgColor}"/>
  <rect x="0" y="0" width="4" height="${height}" fill="${iconColor}"/>
  <g transform="translate(24, 32)">
    <path d="${iconPath}" stroke="${iconColor}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <g transform="translate(36, 0)">
      ${messageMetadata.title ? `<text x="0" y="4" font-family="system-ui, sans-serif" font-size="14" font-weight="500" fill="${textColor}">${messageMetadata.title}</text>` : ''}
      <p className="mt-1 text-sm text-gray-700 dark:text-slate-300 transition-colors duration-200 whitespace-normal break-words overflow-visible" id="toast-content" style={{maxWidth: '320px'}}>
        {messageMetadata.content}
      </p>
      ${messageMetadata.details ? `<text x="0" y="${messageMetadata.title ? '44' : '24'}" font-family="system-ui, sans-serif" font-size="12" fill="#9CA3AF">${messageMetadata.details}</text>` : ''}
    </g>
    ${isFixApplied('banner-dismiss-button') ? `<g transform="translate(${width - 60}, 0)">
          <circle cx="12" cy="12" r="10" fill="#F3F4F6"/>
          <path d="M9 9l6 6m0-6l-6 6" stroke="#6B7280" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>` : ''}
  </g>
</svg>`;
        break;
      case 'modal':
        svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="2" stdDeviation="5" flood-opacity="0.2"/>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" rx="8" ry="8" fill="white" filter="url(#shadow)"/>
  <g transform="translate(${width / 2 - 12}, 40)">
    <circle cx="12" cy="12" r="12" fill="#F3F4F6"/>
    <path d="${iconPath}" stroke="${iconColor}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </g>
  <g text-anchor="middle">
    ${messageMetadata.title ? `<text x="${width / 2}" y="80" font-family="system-ui, sans-serif" font-size="16" font-weight="500" fill="#111827">${messageMetadata.title}</text>` : ''}
    <p className="mt-1 text-sm text-gray-700 dark:text-slate-300 transition-colors duration-200 whitespace-normal break-words overflow-visible" id="toast-content" style={{maxWidth: '320px'}}>
      {messageMetadata.content}
    </p>
    ${messageMetadata.details ? `<text x="${width / 2}" y="${messageMetadata.title ? '135' : '105'}" font-family="system-ui, sans-serif" font-size="12" fill="#9CA3AF">${messageMetadata.details}</text>` : ''}
  </g>
  <g transform="translate(${width / 2 - 100}, ${height - 60})">
    <rect x="0" y="0" width="80" height="36" rx="6" ry="6" fill="#F3F4F6"/>
    <text x="40" y="22" font-family="system-ui, sans-serif" font-size="14" text-anchor="middle" fill="#374151">Cancel</text>
    <rect x="120" y="0" width="80" height="36" rx="6" ry="6" fill="${isFixApplied('modal-button-contrast') ? '#4338CA' : '#4F46E5'}"/>
    <text x="160" y="22" font-family="system-ui, sans-serif" font-size="14" text-anchor="middle" fill="white">Confirm</text>
  </g>
</svg>`;
        break;
      case 'inline':
        svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="1" stdDeviation="2" flood-opacity="0.1"/>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" rx="8" ry="8" fill="white" filter="url(#shadow)"/>
  <rect x="24" y="24" width="${width - 48}" height="80" rx="6" ry="6" fill="${isFixApplied('inline-contrast-fix') ? bgColor : bgColor + '80'}"/>
  <g transform="translate(36, 44)">
    <path d="${iconPath}" stroke="${iconColor}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <g transform="translate(30, 0)">
      ${messageMetadata.title ? `<text x="0" y="4" font-family="system-ui, sans-serif" font-size="14" font-weight="500" fill="${textColor}">${messageMetadata.title}</text>` : ''}
      <p className="mt-1 text-sm text-gray-700 dark:text-slate-300 transition-colors duration-200 whitespace-normal break-words overflow-visible" id="toast-content" style={{maxWidth: '320px'}}>
        {messageMetadata.content}
      </p>
      ${messageMetadata.details ? `<text x="0" y="${messageMetadata.title ? '44' : '24'}" font-family="system-ui, sans-serif" font-size="12" fill="#9CA3AF">${messageMetadata.details}</text>` : ''}
    </g>
  </g>
</svg>`;
        break;
      default:
        svgContent = '';
    }
    return svgContent;
  };
  // Download SVG function
  const downloadSVG = () => {
    const svgContent = generateSVG();
    const blob = new Blob([svgContent], {
      type: 'image/svg+xml'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opentone-${activePreview}-${new Date().getTime()}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    // Show feedback
    setSvgDownloadFeedback(true);
    setTimeout(() => setSvgDownloadFeedback(false), 2000);
  };
  // Get container recommendation banner class based on message intent
  const getRecommendationBannerClass = () => {
    switch (messageMetadata.icon) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };
  // Get container name for display
  const getContainerDisplayName = (container: string) => {
    switch (container) {
      case 'toast':
        return 'Toast';
      case 'banner':
        return 'Banner';
      case 'modal':
        return 'Modal';
      case 'inline':
        return 'Inline';
      default:
        return container.charAt(0).toUpperCase() + container.slice(1);
    }
  };
  // Placeholder content for different preview types
  const previewContent = {
    toast: <div className="overflow-visible">
        <div className="bg-white dark:bg-gray-900 shadow-sm rounded-xl p-4 sm:p-5 max-w-md mx-auto mt-4 relative border border-gray-200 dark:border-gray-700 transition-colors duration-200 break-words whitespace-normal overflow-visible" role="status" aria-labelledby="toast-title toast-content" style={{
        minWidth: '320px',
        width: 'fit-content',
        maxWidth: '450px'
      }}>
          <div className="flex items-start">
            <div className={`flex-shrink-0 ${`bg-${messageMetadata.icon === 'info' ? 'blue' : messageMetadata.icon === 'success' ? 'green' : messageMetadata.icon === 'warning' ? 'yellow' : 'red'}-100 dark:bg-${messageMetadata.icon === 'info' ? 'blue' : messageMetadata.icon === 'success' ? 'green' : messageMetadata.icon === 'warning' ? 'yellow' : 'red'}-900/30 p-2 rounded-full`}`}>
              {messageMetadata.icon === 'success' && <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400" aria-hidden="true" />}
              {messageMetadata.icon === 'warning' && <AlertCircleIcon className="h-6 w-6 text-yellow-600 dark:text-yellow-400" aria-hidden="true" />}
              {messageMetadata.icon === 'info' && <InfoIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" aria-hidden="true" />}
              {messageMetadata.icon === 'error' && <XCircleIcon className="h-6 w-6 text-red-600 dark:text-red-400" aria-hidden="true" />}
            </div>
            <div className="ml-3">
              {messageMetadata.title && <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 transition-colors duration-200 whitespace-normal break-words overflow-visible" id="toast-title" style={{
              maxWidth: '320px'
            }}>
                  {messageMetadata.title}
                </h3>}
              <p className="mt-1 text-sm text-gray-700 dark:text-slate-300 transition-colors duration-200 whitespace-normal break-words overflow-visible" id="toast-content" style={{
              maxWidth: '320px'
            }}>
                {messageMetadata.content}
              </p>
              {messageMetadata.details && <p className="mt-1 text-xs text-gray-500 dark:text-slate-400 transition-colors duration-200" id="toast-details">
                  {messageMetadata.details}
                </p>}
            </div>
          </div>
          {/* SVG Export Button */}
          <button onClick={downloadSVG} className="absolute bottom-3 right-3 p-1.5 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-colors duration-200" aria-label="Download as SVG" title="Download as SVG">
            <ImageIcon size={14} className="text-gray-600 dark:text-gray-300" />
          </button>
          {/* Dismiss button - added by quick fix */}
          {isFixApplied('toast-dismiss-button') && <button className="absolute top-3 right-3 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition-colors duration-200" aria-label="Dismiss notification">
              <XIcon size={16} className="text-gray-500 dark:text-gray-400" />
            </button>}
        </div>
      </div>,
    banner: <div className={`${isMobileView ? 'max-h-[300px] overflow-y-auto pr-1 mb-4' : ''}`}>
        <div className={`${getContrastClass(`bg-${messageMetadata.icon === 'info' ? 'blue' : messageMetadata.icon === 'success' ? 'green' : messageMetadata.icon === 'warning' ? 'yellow' : 'red'}-50`, `bg-${messageMetadata.icon === 'info' ? 'blue' : messageMetadata.icon === 'success' ? 'green' : messageMetadata.icon === 'warning' ? 'yellow' : 'red'}-100`, 'banner-contrast-fix')} dark:bg-gray-800 border-l-4 border-${messageMetadata.icon === 'info' ? 'blue' : messageMetadata.icon === 'success' ? 'green' : messageMetadata.icon === 'warning' ? 'yellow' : 'red'}-500 dark:border-${messageMetadata.icon === 'info' ? 'blue' : messageMetadata.icon === 'success' ? 'green' : messageMetadata.icon === 'warning' ? 'yellow' : 'red'}-500 border border-${messageMetadata.icon === 'info' ? 'blue' : messageMetadata.icon === 'success' ? 'green' : messageMetadata.icon === 'warning' ? 'yellow' : 'red'}-200 dark:border-gray-700 p-4 w-full relative transition-colors duration-200`} role="region" aria-label={`${messageMetadata.icon} banner`} aria-labelledby="banner-title banner-content">
          <MessageContent message={messageMetadata} containerType="banner" darkModeOptimized={true} />
          {/* Dismiss button - added by quick fix */}
          {isFixApplied('banner-dismiss-button') && <button className="absolute top-2 right-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition-colors duration-200" aria-label="Dismiss banner">
              <XIcon size={16} className="text-gray-500 dark:text-gray-400" />
            </button>}
          {/* SVG Export Button */}
          <button onClick={downloadSVG} className="absolute bottom-2 right-2 p-1.5 rounded-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-colors duration-200" aria-label="Download as SVG" title="Download as SVG">
            <ImageIcon size={14} className="text-gray-600 dark:text-gray-300" />
          </button>
        </div>
      </div>,
    modal: <div className={`${isMobileView ? 'max-h-[300px] overflow-y-auto pr-1 mb-4' : ''}`}>
        <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl mx-auto mt-8 p-6 border border-gray-200 dark:border-gray-700 transition-colors duration-200 break-words" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={isFixApplied('modal-keyboard-trap') ? 0 : undefined} style={{
        minWidth: '320px',
        width: 'fit-content',
        maxWidth: '450px'
      }}>
          <div className="text-center">
            <div className={`pb-4 mb-4 border-b ${messageMetadata.icon === 'success' ? 'border-green-500 dark:border-green-500' : messageMetadata.icon === 'warning' ? 'border-yellow-500 dark:border-yellow-500' : messageMetadata.icon === 'info' ? 'border-blue-500 dark:border-blue-500' : 'border-red-500 dark:border-red-500'}`}>
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 dark:bg-gray-700">
                {messageMetadata.icon === 'success' && <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400" aria-hidden="true" />}
                {messageMetadata.icon === 'warning' && <AlertCircleIcon className="h-6 w-6 text-yellow-600 dark:text-yellow-400" aria-hidden="true" />}
                {messageMetadata.icon === 'info' && <InfoIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" aria-hidden="true" />}
                {messageMetadata.icon === 'error' && <XCircleIcon className="h-6 w-6 text-red-600 dark:text-red-400" aria-hidden="true" />}
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-slate-50 mt-2 transition-colors duration-200" id="modal-title">
                {messageMetadata.title}
              </h3>
            </div>
            <div className="mt-2">
              <p className="text-sm text-gray-500 dark:text-gray-300 transition-colors duration-200" id="modal-content">
                {messageMetadata.content}
              </p>
              {messageMetadata.details && <p className="text-sm text-gray-400 dark:text-gray-400 mt-1 transition-colors duration-200" id="modal-details">
                  {messageMetadata.details}
                </p>}
            </div>
            <div className="mt-6 flex justify-center space-x-3">
              <button type="button" className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 border border-transparent dark:border-gray-600 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:focus:ring-gray-400 dark:focus:ring-offset-gray-800 transition-colors duration-200">
                Cancel
              </button>
              <button type="button" className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-blue-400 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200">
                Confirm
              </button>
            </div>
          </div>
          {/* Close button */}
          <button className="absolute top-2 right-2 p-1.5 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-500 transition-colors duration-200" aria-label="Close modal">
            <XIcon size={16} className="text-gray-500 dark:text-slate-200" />
          </button>
          {/* SVG Export Button */}
          <button onClick={downloadSVG} className="absolute bottom-2 right-2 p-1.5 rounded-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-colors duration-200" aria-label="Download as SVG" title="Download as SVG">
            <ImageIcon size={14} className="text-gray-600 dark:text-gray-300" />
          </button>
        </div>
      </div>,
    inline: <div className={`${isMobileView ? 'max-h-[300px] overflow-y-auto pr-1 mb-4' : ''}`}>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mx-auto mt-8 relative border border-gray-200 dark:border-gray-700 transition-colors duration-200 break-words" aria-labelledby="inline-title" style={{
        minWidth: '320px',
        width: 'fit-content',
        maxWidth: '450px'
      }}>
          <div className="mb-4">
            <div className={`p-4 mb-4 rounded-md ${getContrastClass(`bg-${messageMetadata.icon === 'info' ? 'blue' : messageMetadata.icon === 'success' ? 'green' : messageMetadata.icon === 'warning' ? 'yellow' : 'red'}-50`, `bg-${messageMetadata.icon === 'info' ? 'blue' : messageMetadata.icon === 'success' ? 'green' : messageMetadata.icon === 'warning' ? 'yellow' : 'red'}-100`, 'inline-contrast-fix')} dark:bg-gray-800 dark:border dark:border-${messageMetadata.icon === 'info' ? 'blue' : messageMetadata.icon === 'success' ? 'green' : messageMetadata.icon === 'warning' ? 'yellow' : 'red'}-500 dark:border-gray-700`}>
              <div className="flex">
                <div className="flex-shrink-0">
                  {messageMetadata.icon === 'success' && <CheckCircleIcon className="h-5 w-5 text-green-400" aria-hidden="true" />}
                  {messageMetadata.icon === 'warning' && <AlertCircleIcon className="h-5 w-5 text-yellow-400" aria-hidden="true" />}
                  {messageMetadata.icon === 'info' && <InfoIcon className="h-5 w-5 text-blue-400" aria-hidden="true" />}
                  {messageMetadata.icon === 'error' && <XCircleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />}
                </div>
                <div className="ml-3 overflow-visible">
                  <h3 className={`text-sm font-medium text-${messageMetadata.icon === 'info' ? 'blue' : messageMetadata.icon === 'success' ? 'green' : messageMetadata.icon === 'warning' ? 'yellow' : 'red'}-800 dark:text-slate-50 whitespace-normal break-words overflow-visible`} id="inline-title" style={{
                  maxWidth: '320px'
                }}>
                    {messageMetadata.title}
                  </h3>
                  <div className="mt-2 text-sm text-gray-700 dark:text-slate-50 whitespace-normal break-words overflow-visible" style={{
                  maxWidth: '320px'
                }}>
                    <p id="inline-content">{messageMetadata.content}</p>
                    {messageMetadata.details && <p className="mt-1 text-sm text-gray-500 dark:text-slate-50 whitespace-normal break-words" id="inline-details">
                        {messageMetadata.details}
                      </p>}
                  </div>
                </div>
              </div>
            </div>
            <form>
              <div className="mb-4">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-slate-50">
                  Email
                </label>
                <input type="email" id="email" aria-required="true" className={`mt-1 block w-full rounded-md border border-gray-400 dark:border-gray-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:focus:border-indigo-500 dark:focus:ring-indigo-500 dark:focus:ring-1 dark:bg-gray-700 dark:text-slate-50 bg-gray-50 ${isFixApplied('inline-form-labels') ? 'peer' : ''}`} />
                {isFixApplied('inline-form-labels') && <p className="mt-1 invisible peer-invalid:visible text-sm text-red-600 dark:text-red-400" id="email-error">
                    Please enter a valid email address
                  </p>}
              </div>
              <div className="mb-4">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-slate-50">
                  Password
                </label>
                <input type="password" id="password" aria-required="true" className="mt-1 block w-full rounded-md border border-gray-400 dark:border-gray-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:focus:border-indigo-500 dark:focus:ring-indigo-500 dark:focus:ring-1 dark:bg-gray-700 dark:text-slate-50 bg-gray-50" />
              </div>
            </form>
          </div>
          {/* SVG Export Button */}
          <button onClick={downloadSVG} className="absolute bottom-2 right-2 p-1.5 rounded-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-colors duration-200" aria-label="Download as SVG" title="Download as SVG">
            <ImageIcon size={14} className="text-gray-600 dark:text-gray-300" />
          </button>
        </div>
      </div>
  };
  return <div className="h-full flex flex-col min-h-0">
      {/* Header with Tabs and Mobile Accessibility Toggle - with class for measurement */}
      <div className="middle-pane-header sticky top-0 z-30 bg-white dark:bg-dark-card border-b border-gray-200 dark:border-dark-border px-6 flex items-center justify-between flex-shrink-0 bg-header-light dark:bg-header-dark transition-colors duration-200 h-16">
        <PreviewTabs activeTab={activePreview} onTabChange={setActivePreview} />
        <div className="flex items-center space-x-3">
          {!isMobileView && toggleDarkMode && <DarkModeToggle isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />}
          {isMobileView && onToggleRightPanel && <button onClick={onToggleRightPanel} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200" aria-label="Toggle accessibility panel">
              <SlidersIcon size={20} className="text-gray-600 dark:text-gray-400" />
            </button>}
        </div>
      </div>
      {/* Content area with flex column layout and consistent spacing */}
      <div className="flex flex-col flex-1 min-h-0">
        {/* Container recommendation banner - only rendered when needed */}
        {showContainerRecommendation && messageMetadata.recommendedContainer && messageMetadata.recommendedContainer !== activePreview && <div className="recommendation-banner sticky top-[var(--middle-header-h,64px)] z-20 px-6 flex items-center justify-between border-b border-gray-200 dark:border-dark-border flex-shrink-0 bg-gray-50 dark:bg-gray-900 transition-colors duration-200 py-2 mb-0" role="status" aria-live="polite">
              <div className="flex items-center">
                {messageMetadata.icon === 'success' && <CheckCircleIcon size={18} className="text-success-500 mr-2" />}
                {messageMetadata.icon === 'warning' && <AlertCircleIcon size={18} className="text-warning-500 mr-2" />}
                {messageMetadata.icon === 'info' && <InfoIcon size={18} className="text-primary-500 mr-2" />}
                {messageMetadata.icon === 'error' && <XCircleIcon size={18} className="text-danger-500 mr-2" />}
                <span className="text-sm dark:text-gray-300 tracking-tight transition-colors duration-200">
                  <strong className="font-medium">
                    {getContainerDisplayName(messageMetadata.recommendedContainer)}
                  </strong>{' '}
                  is typically used for this message type
                </span>
              </div>
              <button onClick={() => setActivePreview(messageMetadata.recommendedContainer)} className="flex items-center text-sm font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded px-2 py-1 text-blue-600 dark:text-blue-400 transition-colors duration-200" aria-label={`Switch to ${getContainerDisplayName(messageMetadata.recommendedContainer)} container`}>
                Switch <ArrowRightIcon size={14} className="ml-1" />
              </button>
            </div>}
        {/* Responsive layout for content area - removed horizontal padding and top padding to allow gradient to extend fully */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 gap-4">
          {/* Preview content area with proper scrolling - gradient now extends to edges */}
          <div className="md:flex-1 md:overflow-y-auto md:min-h-0 bg-gradient-to-b from-gray-100 to-white dark:from-dark-bg dark:to-gray-800 transition-colors duration-200">
            {/* Mobile preview with sticky tab header and scrollable content */}
            <div className="md:hidden flex flex-col min-h-0 space-y-4 px-4 sm:px-6 pt-4" data-preview-panel>
              {/* Sticky tab header for mobile */}
              <div className="tab-header-mobile sticky top-0 z-20 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 p-2" data-tab-header>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 tracking-tight transition-colors duration-200">
                  {activePreview.charAt(0).toUpperCase() + activePreview.slice(1)}{' '}
                  Preview
                </h2>
              </div>
              {/* Scrollable content area for mobile - THIS IS THE ONLY SCROLL CONTAINER */}
              <div className="overflow-y-auto overscroll-contain min-h-0 space-y-4" style={{
              maxHeight: 'calc(100vh - var(--app-header-h, 56px) - var(--tab-header-h, 48px) - 24px)'
            }} data-tab-content>
                <div className="min-w-[320px]">
                  {previewContent[activePreview]}
                </div>
                {/* Export panel inside scrollable area - now hidden on mobile */}
                <div className="hidden">
                  <ExportPanel activePreview={activePreview} message={messageMetadata} appliedFixes={appliedFixes} isMobileView={isMobileView} />
                </div>
              </div>
            </div>
            {/* Desktop preview with consistent spacing */}
            <div className="hidden md:block space-y-4 px-4 sm:px-6 pt-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 tracking-tight transition-colors duration-200">
                {activePreview.charAt(0).toUpperCase() + activePreview.slice(1)}{' '}
                Preview
              </h2>
              <div className={`${isMobileView ? 'overflow-x-auto pb-4' : ''}`}>
                <div className={`${isMobileView ? 'min-w-[320px]' : ''}`}>
                  {previewContent[activePreview]}
                </div>
              </div>
              {/* Desktop export panel */}
              <div>
                <ExportPanel activePreview={activePreview} message={messageMetadata} appliedFixes={appliedFixes} isMobileView={isMobileView} />
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Toast notification */}
      <Notification message={notification.message} type={notification.type} isVisible={notification.isVisible} onClose={closeNotification} />
      {/* SVG Download Feedback */}
      {svgDownloadFeedback && <div className="fixed bottom-4 right-4 z-50 animate-fade-in">
          <div className="p-4 rounded-lg bg-success-50 dark:bg-success-900 border border-success-200 dark:border-success-700 shadow-md transition-colors duration-200">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <CheckIcon size={20} className="text-success-500 dark:text-success-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 tracking-tight transition-colors duration-200">
                  SVG downloaded successfully
                </p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 transition-colors duration-200">
                  Ready to import into Figma, Sketch, or other design tools.
                </p>
              </div>
            </div>
          </div>
        </div>}
    </div>;
};
export default MiddlePane;