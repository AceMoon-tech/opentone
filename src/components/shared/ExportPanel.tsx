import React, { useEffect, useState, useRef, createElement } from 'react';
import { ClipboardCopyIcon, DownloadIcon, CheckIcon, ImageIcon, ChevronDownIcon, XIcon } from 'lucide-react';
import { MessageMetadata } from './MessageContent';
interface ExportPanelProps {
  activePreview: string;
  message: MessageMetadata;
  appliedFixes: {
    [key: string]: string[];
  };
  isMobileView?: boolean;
}
const ExportPanel: React.FC<ExportPanelProps> = ({
  activePreview,
  message,
  appliedFixes,
  isMobileView = false
}) => {
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [copyFeedbackType, setCopyFeedbackType] = useState<'success' | 'error'>('success');
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [downloadFeedbackType, setDownloadFeedbackType] = useState<'success' | 'error'>('success');
  const [isFormatMenuOpen, setIsFormatMenuOpen] = useState(false);
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<'text' | 'html' | 'json' | 'csv'>('text');
  const [selectedDownloadFormat, setSelectedDownloadFormat] = useState<'html' | 'json' | 'csv' | 'svg'>('json'); // Default to JSON
  const [focusedItemIndex, setFocusedItemIndex] = useState(-1);
  const [focusedDownloadItemIndex, setFocusedDownloadItemIndex] = useState(-1);
  const [isCopying, setIsCopying] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isDownloadToastPaused, setIsDownloadToastPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const formatDropdownRef = useRef<HTMLButtonElement>(null);
  const formatMenuRef = useRef<HTMLDivElement>(null);
  const formatMenuItemsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const downloadFormatDropdownRef = useRef<HTMLButtonElement>(null);
  const downloadFormatMenuRef = useRef<HTMLDivElement>(null);
  const downloadFormatMenuItemsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const copyButtonRef = useRef<HTMLButtonElement>(null);
  const downloadButtonRef = useRef<HTMLButtonElement>(null);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);
  const downloadToastTimerRef = useRef<NodeJS.Timeout | null>(null);
  const toastRef = useRef<HTMLDivElement>(null);
  const downloadToastRef = useRef<HTMLDivElement>(null);
  const exportPanelRef = useRef<HTMLDivElement>(null);
  // Format display names
  const formatLabels = {
    text: 'Text Content',
    html: 'HTML Markup',
    json: 'JSON',
    csv: 'CSV'
  };
  const downloadFormatLabels = {
    html: 'HTML',
    json: 'JSON',
    csv: 'CSV',
    svg: 'SVG'
  };
  // Measure export panel height on mount and window resize
  useEffect(() => {
    const measureExportPanelHeight = () => {
      if (exportPanelRef.current) {
        const height = exportPanelRef.current.offsetHeight;
        document.documentElement.style.setProperty('--export-h', `${height}px`);
      }
    };
    // Initial measurement
    measureExportPanelHeight();
    // Update on window resize
    window.addEventListener('resize', measureExportPanelHeight);
    // Cleanup
    return () => {
      window.removeEventListener('resize', measureExportPanelHeight);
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
  // Validate copy format
  const isValidCopyFormat = (format: string | null): format is 'text' | 'html' | 'json' | 'csv' => {
    return format === 'text' || format === 'html' || format === 'json' || format === 'csv';
  };
  // Load saved copy format preference from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedFormat = localStorage.getItem('copyFormat');
      if (savedFormat && isValidCopyFormat(savedFormat)) {
        setSelectedFormat(savedFormat);
      }
    }
  }, []);
  // Save copy format preference to localStorage when changed
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('copyFormat', selectedFormat);
    }
  }, [selectedFormat]);
  // Listen for storage events to sync copy format across tabs
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleStorageChange = (event: StorageEvent) => {
        if (event.key === 'copyFormat' && event.storageArea === localStorage) {
          const newFormat = event.newValue;
          if (newFormat && isValidCopyFormat(newFormat) && newFormat !== selectedFormat) {
            setSelectedFormat(newFormat);
          }
        }
      };
      window.addEventListener('storage', handleStorageChange);
      return () => {
        window.removeEventListener('storage', handleStorageChange);
      };
    }
  }, [selectedFormat]);
  // Load saved download format preference from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedFormat = localStorage.getItem('downloadFormat');
      if (savedFormat && ['html', 'json', 'csv', 'svg'].includes(savedFormat)) {
        setSelectedDownloadFormat(savedFormat as 'html' | 'json' | 'csv' | 'svg');
      }
    }
  }, []);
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
  // Close the copy format menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isFormatMenuOpen && formatMenuRef.current && !formatMenuRef.current.contains(event.target as Node) && formatDropdownRef.current && !formatDropdownRef.current.contains(event.target as Node)) {
        closeFormatMenu();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isFormatMenuOpen]);
  // Close the download format menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isDownloadMenuOpen && downloadFormatMenuRef.current && !downloadFormatMenuRef.current.contains(event.target as Node) && downloadFormatDropdownRef.current && !downloadFormatDropdownRef.current.contains(event.target as Node)) {
        closeDownloadFormatMenu();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDownloadMenuOpen]);
  // Handle copy format menu keyboard navigation
  const handleMenuKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setFocusedItemIndex(prev => prev < formatMenuItemsRef.current.length - 1 ? prev + 1 : 0);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedItemIndex(prev => prev > 0 ? prev - 1 : formatMenuItemsRef.current.length - 1);
        break;
      case 'Escape':
        e.preventDefault();
        closeFormatMenu();
        break;
      case 'Enter':
      case ' ':
        if (focusedItemIndex >= 0 && focusedItemIndex < formatMenuItemsRef.current.length) {
          e.preventDefault();
          const formats: ('text' | 'html' | 'json' | 'csv')[] = ['text', 'html', 'json', 'csv'];
          if (focusedItemIndex < formats.length) {
            selectFormat(formats[focusedItemIndex]);
          }
        }
        break;
      case 'Tab':
        closeFormatMenu();
        break;
    }
  };
  // Handle download format menu keyboard navigation
  const handleDownloadMenuKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setFocusedDownloadItemIndex(prev => prev < downloadFormatMenuItemsRef.current.length - 1 ? prev + 1 : 0);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedDownloadItemIndex(prev => prev > 0 ? prev - 1 : downloadFormatMenuItemsRef.current.length - 1);
        break;
      case 'Escape':
        e.preventDefault();
        closeDownloadFormatMenu();
        break;
      case 'Enter':
      case ' ':
        if (focusedDownloadItemIndex >= 0 && focusedDownloadItemIndex < downloadFormatMenuItemsRef.current.length) {
          e.preventDefault();
          const formats: ('html' | 'json' | 'csv' | 'svg')[] = ['html', 'json', 'csv', 'svg'];
          if (focusedDownloadItemIndex < formats.length) {
            selectDownloadFormat(formats[focusedDownloadItemIndex]);
          }
        }
        break;
      case 'Tab':
        closeDownloadFormatMenu();
        break;
    }
  };
  // Focus management for copy menu items
  useEffect(() => {
    if (isFormatMenuOpen && focusedItemIndex >= 0 && formatMenuItemsRef.current[focusedItemIndex]) {
      formatMenuItemsRef.current[focusedItemIndex]?.focus();
    }
  }, [focusedItemIndex, isFormatMenuOpen]);
  // Focus management for download menu items
  useEffect(() => {
    if (isDownloadMenuOpen && focusedDownloadItemIndex >= 0 && downloadFormatMenuItemsRef.current[focusedDownloadItemIndex]) {
      downloadFormatMenuItemsRef.current[focusedDownloadItemIndex]?.focus();
    }
  }, [focusedDownloadItemIndex, isDownloadMenuOpen]);
  // Toggle copy format menu open/closed
  const toggleFormatMenu = () => {
    if (!isFormatMenuOpen) {
      setIsFormatMenuOpen(true);
      setFocusedItemIndex(0);
    } else {
      closeFormatMenu();
    }
  };
  // Toggle download format menu open/closed
  const toggleDownloadFormatMenu = () => {
    if (!isDownloadMenuOpen) {
      setIsDownloadMenuOpen(true);
      setFocusedDownloadItemIndex(0);
    } else {
      closeDownloadFormatMenu();
    }
  };
  // Close copy format menu and return focus to button
  const closeFormatMenu = () => {
    setIsFormatMenuOpen(false);
    setFocusedItemIndex(-1);
    formatDropdownRef.current?.focus();
  };
  // Close download format menu and return focus to button
  const closeDownloadFormatMenu = () => {
    setIsDownloadMenuOpen(false);
    setFocusedDownloadItemIndex(-1);
    downloadFormatDropdownRef.current?.focus();
  };
  // Select a copy format and close the menu
  const selectFormat = (format: 'text' | 'html' | 'json' | 'csv') => {
    setSelectedFormat(format);
    closeFormatMenu();
    // localStorage update is handled by the useEffect
  };
  // Select a download format and close the menu
  const selectDownloadFormat = (format: 'html' | 'json' | 'csv' | 'svg') => {
    setSelectedDownloadFormat(format);
    closeDownloadFormatMenu();
  };
  // Generate plain text content
  const getText = () => {
    return `${message.title ? message.title + '\n' : ''}${message.content}${message.details ? '\n' + message.details : ''}`;
  };
  // Generate HTML markup based on the container type
  const generateHTML = () => {
    const {
      title,
      content,
      details,
      icon
    } = message;
    // Basic HTML structure based on container type
    switch (activePreview) {
      case 'toast':
        return `<div role="status" aria-labelledby="toast-title toast-content" class="notification-toast">
  <div class="notification-icon ${icon}"></div>
  <div class="notification-content">
    <h3 id="toast-title">${title || ''}</h3>
    <p id="toast-content">${content}</p>
    ${details ? `<p id="toast-details">${details}</p>` : ''}
  </div>
  ${appliedFixes[activePreview]?.includes('toast-dismiss-button') ? '<button aria-label="Dismiss notification" class="dismiss-button"></button>' : ''}
</div>`;
      case 'banner':
        return `<div role="region" aria-labelledby="banner-title banner-content" class="notification-banner ${icon}">
  <div class="notification-icon ${icon}"></div>
  <div class="notification-content">
    <h3 id="banner-title">${title || ''}</h3>
    <p id="banner-content">${content}</p>
    ${details ? `<p id="banner-details">${details}</p>` : ''}
  </div>
  ${appliedFixes[activePreview]?.includes('banner-dismiss-button') ? '<button aria-label="Dismiss banner" class="dismiss-button"></button>' : ''}
</div>`;
      case 'modal':
        return `<div role="dialog" aria-modal="true" aria-labelledby="modal-title" class="notification-modal">
  <div class="notification-icon ${icon}"></div>
  <h3 id="modal-title">${title || ''}</h3>
  <div class="notification-content">
    <p id="modal-content">${content}</p>
    ${details ? `<p id="modal-details">${details}</p>` : ''}
  </div>
  <div class="modal-actions">
    <button type="button">Cancel</button>
    <button type="button">Confirm</button>
  </div>
</div>`;
      case 'inline':
        return `<div aria-labelledby="inline-title" class="notification-inline">
  <div class="notification-message ${icon}">
    <div class="notification-icon ${icon}"></div>
    <div class="notification-content">
      <h3 id="inline-title">${title || ''}</h3>
      <p id="inline-content">${content}</p>
      ${details ? `<p id="inline-details">${details}</p>` : ''}
    </div>
  </div>
</div>`;
      default:
        return '';
    }
  };
  // Generate JSON data
  const generateJSON = () => {
    const accessibilityInfo = {
      ariaRole: activePreview === 'toast' ? 'status' : activePreview === 'banner' ? 'region' : activePreview === 'modal' ? 'dialog' : undefined,
      ariaLive: message.icon === 'error' ? 'assertive' : 'polite',
      ariaLabelledby: `${activePreview}-title ${activePreview}-content`,
      appliedFixes: appliedFixes[activePreview] || []
    };
    return JSON.stringify({
      messageType: activePreview,
      content: {
        title: message.title,
        body: message.content,
        details: message.details
      },
      styling: {
        icon: message.icon,
        recommendedContainer: message.recommendedContainer
      },
      accessibility: accessibilityInfo
    }, null, 2);
  };
  // Generate CSV data
  const generateCSV = () => {
    const headers = ['Type', 'Title', 'Content', 'Details', 'Icon', 'Container', 'ARIA Role', 'Applied Fixes'];
    const appliedFixesStr = (appliedFixes[activePreview] || []).join('; ');
    const ariaRole = activePreview === 'toast' ? 'status' : activePreview === 'banner' ? 'region' : activePreview === 'modal' ? 'dialog' : '';
    const row = [activePreview, message.title || '', message.content, message.details || '', message.icon, message.recommendedContainer, ariaRole, appliedFixesStr].map(value => `"${String(value).replace(/"/g, '""')}"`).join(',');
    return `${headers.join(',')}\n${row}`;
  };
  /**
   * Helper function to copy content to clipboard with fallbacks
   */
  const copySelected = async (format: 'text' | 'html' | 'json' | 'csv'): Promise<boolean> => {
    let content = '';
    let plainTextContent = '';
    // Get content based on selected format
    switch (format) {
      case 'text':
        content = getText();
        plainTextContent = content;
        break;
      case 'html':
        content = generateHTML();
        plainTextContent = getText(); // Use plain text as fallback
        break;
      case 'json':
        content = generateJSON();
        plainTextContent = content;
        break;
      case 'csv':
        content = generateCSV();
        plainTextContent = content;
        break;
    }
    // Guard for SSR
    if (typeof window === 'undefined') {
      console.warn('Clipboard API not available in server environment');
      return false;
    }
    try {
      // Check if we're in a secure context and Clipboard API is available
      if (navigator.clipboard) {
        // Special handling for HTML format - use ClipboardItem if supported
        if (format === 'html' && window.ClipboardItem) {
          try {
            await navigator.clipboard.write([new ClipboardItem({
              'text/html': new Blob([content], {
                type: 'text/html'
              }),
              'text/plain': new Blob([plainTextContent], {
                type: 'text/plain'
              })
            })]);
            return true;
          } catch (htmlError) {
            console.warn('Rich HTML clipboard copy failed, falling back to text', htmlError);
            // Fall back to text-only clipboard
            await navigator.clipboard.writeText(content);
            return true;
          }
        } else {
          // Standard text copy for other formats
          await navigator.clipboard.writeText(content);
          return true;
        }
      } else {
        // Legacy fallback using execCommand
        return legacyClipboardCopy(content);
      }
    } catch (err) {
      console.error('Clipboard API failed, trying fallback', err);
      // Try legacy method as fallback
      return legacyClipboardCopy(content);
    }
  };
  /**
   * Legacy clipboard copy method using execCommand
   */
  const legacyClipboardCopy = (text: string): boolean => {
    try {
      // Create a temporary textarea element
      const textarea = document.createElement('textarea');
      textarea.value = text;
      // Make it invisible but part of the document
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      textarea.style.top = '0';
      textarea.setAttribute('readonly', '');
      document.body.appendChild(textarea);
      // Select the text and copy it
      textarea.select();
      const successful = document.execCommand('copy');
      // Clean up
      document.body.removeChild(textarea);
      return successful;
    } catch (err) {
      console.error('Legacy clipboard copy failed', err);
      return false;
    }
  };
  // Copy to clipboard function
  const copyToClipboard = async () => {
    // Prevent multiple copy attempts
    if (isCopying) return;
    setIsCopying(true);
    try {
      const success = await copySelected(selectedFormat);
      if (success) {
        setCopyFeedbackType('success');
        setCopyFeedback(formatLabels[selectedFormat]);
        // Return focus to the copy button (but don't force it if user has moved focus)
        if (document.activeElement === copyButtonRef.current) {
          copyButtonRef.current?.focus();
        }
      } else {
        throw new Error('Copy operation failed');
      }
    } catch (err) {
      console.error('Failed to copy: ', err);
      setCopyFeedbackType('error');
      setCopyFeedback('failed');
    } finally {
      // Re-enable the button after a short delay
      setTimeout(() => {
        setIsCopying(false);
      }, 300);
    }
  };
  // Handle file download with the selected format
  const handleDownload = () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      downloadFile(selectedDownloadFormat);
      setDownloadFeedbackType('success');
      setDownloadFeedback(downloadFormatLabels[selectedDownloadFormat]);
    } catch (err) {
      console.error('Failed to download: ', err);
      setDownloadFeedbackType('error');
      setDownloadFeedback('failed');
    } finally {
      // Re-enable the button after a short delay
      setTimeout(() => {
        setIsDownloading(false);
      }, 300);
    }
  };
  // Download file function
  const downloadFile = (type: 'html' | 'json' | 'csv' | 'svg') => {
    let content = '';
    let mimeType = '';
    let fileExtension = '';
    switch (type) {
      case 'html':
        content = generateHTML();
        mimeType = 'text/html';
        fileExtension = 'html';
        break;
      case 'json':
        content = generateJSON();
        mimeType = 'application/json';
        fileExtension = 'json';
        break;
      case 'csv':
        content = generateCSV();
        mimeType = 'text/csv';
        fileExtension = 'csv';
        break;
      case 'svg':
        content = generateSVG();
        mimeType = 'image/svg+xml';
        fileExtension = 'svg';
        break;
    }
    const blob = new Blob([content], {
      type: mimeType
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opentone-${activePreview}-${new Date().getTime()}.${fileExtension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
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
    const iconColor = message.icon === 'success' ? '#10B981' : message.icon === 'warning' ? '#F59E0B' : message.icon === 'info' ? '#3B82F6' : '#EF4444';
    const bgColor = message.icon === 'success' ? '#D1FAE5' : message.icon === 'warning' ? '#FEF3C7' : message.icon === 'info' ? '#DBEAFE' : '#FEE2E2';
    const textColor = message.icon === 'success' ? '#065F46' : message.icon === 'warning' ? '#92400E' : message.icon === 'info' ? '#1E40AF' : '#991B1B';
    // Define icon paths based on message type
    let iconPath = '';
    if (message.icon === 'success') {
      iconPath = 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
    } else if (message.icon === 'warning') {
      iconPath = 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z';
    } else if (message.icon === 'info') {
      iconPath = 'M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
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
      ${message.title ? `<text x="0" y="4" font-family="system-ui, sans-serif" font-size="14" font-weight="500" fill="#111827">${message.title}</text>` : ''}
      <text x="0" y="${message.title ? '24' : '4'}" font-family="system-ui, sans-serif" font-size="14" fill="#6B7280">${message.content}</text>
      ${message.details ? `<text x="0" y="${message.title ? '44' : '24'}" font-family="system-ui, sans-serif" font-size="12" fill="#9CA3AF">${message.details}</text>` : ''}
    </g>
    ${appliedFixes[activePreview]?.includes('toast-dismiss-button') ? `<g transform="translate(${width - 60}, 0)">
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
      ${message.title ? `<text x="0" y="4" font-family="system-ui, sans-serif" font-size="14" font-weight="500" fill="${textColor}">${message.title}</text>` : ''}
      <text x="0" y="${message.title ? '24' : '4'}" font-family="system-ui, sans-serif" font-size="14" fill="${textColor}">${message.content}</text>
      ${message.details ? `<text x="0" y="${message.title ? '44' : '24'}" font-family="system-ui, sans-serif" font-size="12" fill="${textColor}">${message.details}</text>` : ''}
    </g>
    ${appliedFixes[activePreview]?.includes('banner-dismiss-button') ? `<g transform="translate(${width - 60}, 0)">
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
    ${message.title ? `<text x="${width / 2}" y="80" font-family="system-ui, sans-serif" font-size="16" font-weight="500" fill="#111827">${message.title}</text>` : ''}
    <text x="${width / 2}" y="${message.title ? '110' : '80'}" font-family="system-ui, sans-serif" font-size="14" fill="#6B7280">${message.content}</text>
    ${message.details ? `<text x="${width / 2}" y="${message.title ? '135' : '105'}" font-family="system-ui, sans-serif" font-size="12" fill="#9CA3AF">${message.details}</text>` : ''}
  </g>
  <g transform="translate(${width / 2 - 100}, ${height - 60})">
    <rect x="0" y="0" width="80" height="36" rx="6" ry="6" fill="#F3F4F6"/>
    <text x="40" y="22" font-family="system-ui, sans-serif" font-size="14" text-anchor="middle" fill="#374151">Cancel</text>
    <rect x="120" y="0" width="80" height="36" rx="6" ry="6" fill="${appliedFixes[activePreview]?.includes('modal-button-contrast') ? '#4338CA' : '#4F46E5'}"/>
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
  <rect x="24" y="24" width="${width - 48}" height="80" rx="6" ry="6" fill="${appliedFixes[activePreview]?.includes('inline-contrast-fix') ? bgColor : lightenColor(bgColor)}"/>
  <g transform="translate(36, 44)">
    <path d="${iconPath}" stroke="${iconColor}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <g transform="translate(30, 0)">
      ${message.title ? `<text x="0" y="4" font-family="system-ui, sans-serif" font-size="14" font-weight="500" fill="${textColor}">${message.title}</text>` : ''}
      <text x="0" y="${message.title ? '24' : '4'}" font-family="system-ui, sans-serif" font-size="14" fill="#4B5563">${message.content}</text>
      ${message.details ? `<text x="0" y="${message.title ? '44' : '24'}" font-family="system-ui, sans-serif" font-size="12" fill="#6B7280">${message.details}</text>` : ''}
    </g>
  </g>
</svg>`;
        break;
      default:
        svgContent = '';
    }
    return svgContent;
  };
  // Helper function to lighten a color for SVG
  const lightenColor = (hexColor: string) => {
    // Simple lightening by converting to a more transparent version
    return hexColor + '80'; // 50% opacity
  };
  // Toast timeout management for copy feedback
  useEffect(() => {
    if (copyFeedback && !isPaused) {
      // Clear any existing timer
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      // Set new timer for 6 seconds
      toastTimerRef.current = setTimeout(() => {
        setCopyFeedback(null);
      }, 6000);
      return () => {
        if (toastTimerRef.current) {
          clearTimeout(toastTimerRef.current);
        }
      };
    }
  }, [copyFeedback, isPaused]);
  // Toast timeout management for download feedback
  useEffect(() => {
    if (downloadFeedback && !isDownloadToastPaused) {
      // Clear any existing timer
      if (downloadToastTimerRef.current) {
        clearTimeout(downloadToastTimerRef.current);
      }
      // Set new timer for 6 seconds
      downloadToastTimerRef.current = setTimeout(() => {
        setDownloadFeedback(null);
      }, 6000);
      return () => {
        if (downloadToastTimerRef.current) {
          clearTimeout(downloadToastTimerRef.current);
        }
      };
    }
  }, [downloadFeedback, isDownloadToastPaused]);
  // Handle copy toast interaction (pause/resume timer)
  const handleToastMouseEnter = () => {
    setIsPaused(true);
  };
  const handleToastMouseLeave = () => {
    setIsPaused(false);
  };
  const handleToastFocus = () => {
    setIsPaused(true);
  };
  const handleToastBlur = (e: React.FocusEvent) => {
    // Only unpause if focus is moving outside the toast
    if (toastRef.current && !toastRef.current.contains(e.relatedTarget as Node)) {
      setIsPaused(false);
    }
  };
  // Handle download toast interaction (pause/resume timer)
  const handleDownloadToastMouseEnter = () => {
    setIsDownloadToastPaused(true);
  };
  const handleDownloadToastMouseLeave = () => {
    setIsDownloadToastPaused(false);
  };
  const handleDownloadToastFocus = () => {
    setIsDownloadToastPaused(true);
  };
  const handleDownloadToastBlur = (e: React.FocusEvent) => {
    // Only unpause if focus is moving outside the toast
    if (downloadToastRef.current && !downloadToastRef.current.contains(e.relatedTarget as Node)) {
      setIsDownloadToastPaused(false);
    }
  };
  // Handle Escape key to dismiss copy toast
  const handleToastKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setCopyFeedback(null);
    }
  };
  // Handle Escape key to dismiss download toast
  const handleDownloadToastKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setDownloadFeedback(null);
    }
  };
  // Dismiss copy toast manually
  const dismissToast = () => {
    setCopyFeedback(null);
  };
  // Dismiss download toast manually
  const dismissDownloadToast = () => {
    setDownloadFeedback(null);
  };
  return <div className={isMobileView ? 'hidden' : ''}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 transition-colors duration-200">
        Export Options
      </h3>
      <div ref={exportPanelRef} className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200">
        <div className="space-y-4">
          {/* Copy to clipboard section */}
          <div>
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 transition-colors duration-200">
              Copy to clipboard as
            </h4>
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-x-0 sm:space-x-4">
              <div className="relative">
                <button ref={formatDropdownRef} onClick={toggleFormatMenu} onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleFormatMenu();
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  toggleFormatMenu();
                }
              }} className="inline-flex items-center justify-between h-9 px-3 text-sm rounded-md border bg-white text-gray-900 border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 dark:bg-gray-800 dark:text-slate-50 dark:border-gray-700 dark:hover:bg-gray-700 dark:focus:ring-blue-400 dark:ring-offset-gray-900 transition-colors duration-200 min-w-[160px] mb-2 sm:mb-0" aria-haspopup="listbox" aria-expanded={isFormatMenuOpen} aria-label="Select format to copy" disabled={isCopying}>
                  <span>{formatLabels[selectedFormat]}</span>
                  <ChevronDownIcon size={16} className="ml-2 h-4 w-4" />
                </button>
                {isFormatMenuOpen && <div ref={formatMenuRef} className="absolute left-0 mt-1 z-50 max-h-60 overflow-auto w-full origin-top-left rounded-md bg-white dark:bg-gray-800 shadow-md ring-1 ring-black ring-opacity-5 focus:outline-none border border-gray-200 dark:border-gray-700 transition-colors duration-200" role="listbox" aria-labelledby="format-dropdown" onKeyDown={handleMenuKeyDown} style={{
                minWidth: '160px'
              }}>
                    <div className="py-1" role="none">
                      <button ref={el => formatMenuItemsRef.current[0] = el} onClick={() => selectFormat('text')} className={`text-sm px-3 py-2 text-gray-900 dark:text-slate-50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 group flex items-center w-full transition-colors duration-200 ${selectedFormat === 'text' ? 'bg-gray-100 dark:bg-gray-700' : ''}`} role="option" aria-selected={selectedFormat === 'text'} tabIndex={focusedItemIndex === 0 ? 0 : -1}>
                        Text Content
                      </button>
                      <button ref={el => formatMenuItemsRef.current[1] = el} onClick={() => selectFormat('html')} className={`text-sm px-3 py-2 text-gray-900 dark:text-slate-50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 group flex items-center w-full transition-colors duration-200 ${selectedFormat === 'html' ? 'bg-gray-100 dark:bg-gray-700' : ''}`} role="option" aria-selected={selectedFormat === 'html'} tabIndex={focusedItemIndex === 1 ? 0 : -1}>
                        HTML Markup
                      </button>
                      <button ref={el => formatMenuItemsRef.current[2] = el} onClick={() => selectFormat('json')} className={`text-sm px-3 py-2 text-gray-900 dark:text-slate-50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 group flex items-center w-full transition-colors duration-200 ${selectedFormat === 'json' ? 'bg-gray-100 dark:bg-gray-700' : ''}`} role="option" aria-selected={selectedFormat === 'json'} tabIndex={focusedItemIndex === 2 ? 0 : -1}>
                        JSON
                      </button>
                      <button ref={el => formatMenuItemsRef.current[3] = el} onClick={() => selectFormat('csv')} className={`text-sm px-3 py-2 text-gray-900 dark:text-slate-50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 group flex items-center w-full transition-colors duration-200 ${selectedFormat === 'csv' ? 'bg-gray-100 dark:bg-gray-700' : ''}`} role="option" aria-selected={selectedFormat === 'csv'} tabIndex={focusedItemIndex === 3 ? 0 : -1}>
                        CSV
                      </button>
                    </div>
                  </div>}
              </div>
              <button ref={copyButtonRef} onClick={copyToClipboard} disabled={isCopying} className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md bg-blue-600 hover:bg-blue-700 text-white border border-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-blue-400 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200" aria-label={`Copy ${formatLabels[selectedFormat]} to clipboard`} aria-busy={isCopying}>
                {isCopying ? <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg> : <ClipboardCopyIcon size={16} className="mr-1.5 h-4 w-4" />}
                Copy
              </button>
            </div>
            {/* Copy feedback notification */}
            {copyFeedback && <div ref={toastRef} className={`mt-3 inline-flex items-center px-3 py-2 text-xs font-medium rounded border transition-colors duration-200 ${copyFeedbackType === 'success' ? 'text-green-800 dark:text-green-200 bg-green-100 dark:bg-green-900/30 border-green-200 dark:border-green-800' : 'text-red-800 dark:text-red-200 bg-red-100 dark:bg-red-900/30 border-red-200 dark:border-red-800'} ${prefersReducedMotion ? '' : 'animate-fade-in'}`} role="status" aria-live="polite" onMouseEnter={handleToastMouseEnter} onMouseLeave={handleToastMouseLeave} onFocus={handleToastFocus} onBlur={handleToastBlur} onKeyDown={handleToastKeyDown} tabIndex={0}>
                {copyFeedbackType === 'success' ? <>
                    <CheckIcon size={14} className="mr-1.5" />
                    <span className="mr-2">
                      {copyFeedback} copied to clipboard
                    </span>
                    <button onClick={dismissToast} className="ml-2 p-0.5 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-800 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400" aria-label="Dismiss notification">
                      <XIcon size={12} />
                    </button>
                  </> : <>
                    <XIcon size={14} className="mr-1.5" />
                    <span className="mr-2">Copy failed. Try again.</span>
                    <button onClick={dismissToast} className="ml-2 p-0.5 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500 dark:focus:ring-red-400" aria-label="Dismiss notification">
                      <XIcon size={12} />
                    </button>
                  </>}
              </div>}
          </div>
          {/* Download files section */}
          <div>
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 transition-colors duration-200">
              Download file as
            </h4>
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-x-0 sm:space-x-4">
              <div className="relative">
                <button ref={downloadFormatDropdownRef} onClick={toggleDownloadFormatMenu} onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleDownloadFormatMenu();
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  toggleDownloadFormatMenu();
                }
              }} className="inline-flex items-center justify-between h-9 px-3 text-sm rounded-md border bg-white text-gray-900 border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 dark:bg-gray-800 dark:text-slate-50 dark:border-gray-700 dark:hover:bg-gray-700 dark:focus:ring-blue-400 dark:ring-offset-gray-900 transition-colors duration-200 min-w-[160px] mb-2 sm:mb-0" aria-haspopup="listbox" aria-expanded={isDownloadMenuOpen} aria-label="Download File As" disabled={isDownloading}>
                  <span>{downloadFormatLabels[selectedDownloadFormat]}</span>
                  <ChevronDownIcon size={16} className="ml-2 h-4 w-4" />
                </button>
                {isDownloadMenuOpen && <div ref={downloadFormatMenuRef} className="absolute left-0 mt-1 z-50 max-h-60 overflow-auto w-full origin-top-left rounded-md bg-white dark:bg-gray-800 shadow-md ring-1 ring-black ring-opacity-5 focus:outline-none border border-gray-200 dark:border-gray-700 transition-colors duration-200" role="listbox" aria-labelledby="download-format-dropdown" onKeyDown={handleDownloadMenuKeyDown}>
                    <div className="py-1" role="none">
                      <button ref={el => downloadFormatMenuItemsRef.current[0] = el} onClick={() => selectDownloadFormat('html')} className={`text-sm px-3 py-2 text-gray-900 dark:text-slate-50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 group flex items-center w-full transition-colors duration-200 ${selectedDownloadFormat === 'html' ? 'bg-gray-100 dark:bg-gray-700' : ''}`} role="option" aria-selected={selectedDownloadFormat === 'html'} tabIndex={focusedDownloadItemIndex === 0 ? 0 : -1}>
                        HTML
                      </button>
                      <button ref={el => downloadFormatMenuItemsRef.current[1] = el} onClick={() => selectDownloadFormat('json')} className={`text-sm px-3 py-2 text-gray-900 dark:text-slate-50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 group flex items-center w-full transition-colors duration-200 ${selectedDownloadFormat === 'json' ? 'bg-gray-100 dark:bg-gray-700' : ''}`} role="option" aria-selected={selectedDownloadFormat === 'json'} tabIndex={focusedDownloadItemIndex === 1 ? 0 : -1}>
                        JSON
                      </button>
                      <button ref={el => downloadFormatMenuItemsRef.current[2] = el} onClick={() => selectDownloadFormat('csv')} className={`text-sm px-3 py-2 text-gray-900 dark:text-slate-50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 group flex items-center w-full transition-colors duration-200 ${selectedDownloadFormat === 'csv' ? 'bg-gray-100 dark:bg-gray-700' : ''}`} role="option" aria-selected={selectedDownloadFormat === 'csv'} tabIndex={focusedDownloadItemIndex === 2 ? 0 : -1}>
                        CSV
                      </button>
                      <button ref={el => downloadFormatMenuItemsRef.current[3] = el} onClick={() => selectDownloadFormat('svg')} className={`text-sm px-3 py-2 text-gray-900 dark:text-slate-50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 group flex items-center w-full transition-colors duration-200 ${selectedDownloadFormat === 'svg' ? 'bg-gray-100 dark:bg-gray-700' : ''}`} role="option" aria-selected={selectedDownloadFormat === 'svg'} tabIndex={focusedDownloadItemIndex === 3 ? 0 : -1}>
                        SVG
                      </button>
                    </div>
                  </div>}
              </div>
              <button ref={downloadButtonRef} onClick={handleDownload} disabled={isDownloading} className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md bg-blue-600 hover:bg-blue-700 text-white border border-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-blue-400 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200" aria-label="Download selected format as file" aria-busy={isDownloading}>
                {isDownloading ? <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg> : <DownloadIcon size={16} className="mr-1.5 h-4 w-4" />}
                Download
              </button>
            </div>
            {/* Download feedback notification */}
            {downloadFeedback && <div ref={downloadToastRef} className={`mt-3 inline-flex items-center px-3 py-2 text-xs font-medium rounded border transition-colors duration-200 ${downloadFeedbackType === 'success' ? 'text-green-800 dark:text-green-200 bg-green-100 dark:bg-green-900/30 border-green-200 dark:border-green-800' : 'text-red-800 dark:text-red-200 bg-red-100 dark:bg-red-900/30 border-red-200 dark:border-red-800'} ${prefersReducedMotion ? '' : 'animate-fade-in'}`} role="status" aria-live="polite" onMouseEnter={handleDownloadToastMouseEnter} onMouseLeave={handleDownloadToastMouseLeave} onFocus={handleDownloadToastFocus} onBlur={handleDownloadToastBlur} onKeyDown={handleDownloadToastKeyDown} tabIndex={0}>
                {downloadFeedbackType === 'success' ? <>
                    <CheckIcon size={14} className="mr-1.5" />
                    <span className="mr-2">
                      Downloaded {downloadFeedback} file
                    </span>
                    <button onClick={dismissDownloadToast} className="ml-2 p-0.5 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-800 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400" aria-label="Dismiss notification">
                      <XIcon size={12} />
                    </button>
                  </> : <>
                    <XIcon size={14} className="mr-1.5" />
                    <span className="mr-2">Download failed. Try again.</span>
                    <button onClick={dismissDownloadToast} className="ml-2 p-0.5 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500 dark:focus:ring-red-400" aria-label="Dismiss notification">
                      <XIcon size={12} />
                    </button>
                  </>}
              </div>}
          </div>
        </div>
      </div>
    </div>;
};
export default ExportPanel;