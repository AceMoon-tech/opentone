import React, { useEffect } from 'react';
import { ChevronRightIcon, ChevronLeftIcon, XIcon } from 'lucide-react';
import AccessibilityCheck from './shared/AccessibilityCheck';
interface RightPaneProps {
  isExpanded: boolean;
  onToggleExpand: () => void;
  activePreview: string;
  appliedFixes: {
    [key: string]: string[];
  };
  onApplyFix: (previewType: string, fixId: string) => void;
  isMobileView?: boolean;
  onClose?: () => void;
  isDarkMode?: boolean;
}
const RightPane: React.FC<RightPaneProps> = ({
  isExpanded,
  onToggleExpand,
  activePreview,
  appliedFixes,
  onApplyFix,
  isMobileView = false,
  onClose,
  isDarkMode = false
}) => {
  // Measure header height
  useEffect(() => {
    const headerEl = document.querySelector('.right-pane-header');
    if (headerEl) {
      const headerHeight = headerEl.clientHeight;
      document.documentElement.style.setProperty('--right-header-h', `${headerHeight}px`);
    }
    // Re-measure on resize
    const handleResize = () => {
      if (headerEl) {
        const headerHeight = headerEl.clientHeight;
        document.documentElement.style.setProperty('--right-header-h', `${headerHeight}px`);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isExpanded, isMobileView]);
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
  // Check if a specific fix has been applied
  const isFixApplied = (fixId: string) => appliedFixes[activePreview]?.includes(fixId);
  // Define accessibility checks for each preview type
  const accessibilityChecksMap = {
    toast: [{
      id: 'toast-color-contrast',
      type: 'WCAG 2.2 AA',
      title: 'Color contrast ratio',
      description: 'The success icon color has a contrast ratio of 4.5:1 against its background, meeting WCAG AA requirements.',
      status: 'success',
      quickFix: null
    }, {
      id: 'toast-aria-role',
      type: 'ARIA',
      title: 'Role attribute present',
      description: 'Toast notification has role="status" for proper screen reader announcement.',
      status: 'success',
      quickFix: null
    }, {
      id: 'toast-dismiss-button',
      type: 'WCAG 2.2 AA',
      title: 'Dismissible notification',
      description: 'Toast notifications should be dismissible to avoid blocking content for users who take longer to read.',
      status: 'warning',
      quickFix: 'Add dismiss button with ARIA label'
    }, {
      id: 'toast-text-hierarchy',
      type: 'WCAG 2.2 AA',
      title: 'Text content hierarchy',
      description: 'Message uses proper heading structure with descriptive content.',
      status: 'success',
      quickFix: null
    }],
    banner: [{
      id: 'banner-semantic',
      type: 'WCAG 2.2 AA',
      title: 'Semantic meaning',
      description: 'The banner uses both color and icon to convey information type, with aria-label for screen readers.',
      status: 'success',
      quickFix: null
    }, {
      id: 'banner-contrast-fix',
      type: 'WCAG 2.2 AA',
      title: 'Background contrast',
      description: 'The background color provides insufficient contrast with the text content for some vision conditions.',
      status: 'warning',
      quickFix: 'Enhance background contrast'
    }, {
      id: 'banner-dismiss-button',
      type: 'WCAG 2.2 AA',
      title: 'Dismissible banner',
      description: 'Important banners should be dismissible for users who have read and acknowledged the content.',
      status: 'warning',
      quickFix: 'Add dismiss button with ARIA label'
    }, {
      id: 'banner-role',
      type: 'ARIA',
      title: 'Role attribute present',
      description: 'Banner has role="region" for proper landmark navigation.',
      status: 'success',
      quickFix: null
    }],
    modal: [{
      id: 'modal-aria',
      type: 'ARIA',
      title: 'ARIA attributes present',
      description: 'Modal has role="dialog" and aria-modal="true" for proper screen reader context.',
      status: 'success',
      quickFix: null
    }, {
      id: 'modal-keyboard-trap',
      type: 'WCAG 2.2 AA',
      title: 'Keyboard trap',
      description: 'Modal should trap keyboard focus to prevent users from accidentally interacting with background content.',
      status: 'warning',
      quickFix: 'Add focus trap to modal'
    }, {
      id: 'modal-focus-visible',
      type: 'WCAG 2.2 AA',
      title: 'Focus visibility',
      description: 'The modal buttons should use focus-visible for better keyboard navigation.',
      status: 'warning',
      quickFix: 'Enhance focus indicators'
    }, {
      id: 'modal-button-contrast',
      type: 'WCAG 2.2 AA',
      title: 'Button contrast',
      description: 'The primary action button has a contrast ratio of 3.8:1, which is below the recommended 4.5:1 for small text.',
      status: 'error',
      quickFix: 'Increase button contrast'
    }],
    inline: [{
      id: 'inline-form-association',
      type: 'ARIA',
      title: 'Form field association',
      description: 'Message is properly associated with form context using aria attributes.',
      status: 'success',
      quickFix: null
    }, {
      id: 'inline-contrast-fix',
      type: 'WCAG 2.2 AA',
      title: 'Message contrast',
      description: 'The background color of the message provides insufficient contrast for some vision conditions.',
      status: 'warning',
      quickFix: 'Enhance message contrast'
    }, {
      id: 'inline-form-labels',
      type: 'WCAG 2.2 AA',
      title: 'Form validation feedback',
      description: 'Form should provide clear validation feedback for screen readers when errors occur.',
      status: 'warning',
      quickFix: 'Add validation feedback'
    }, {
      id: 'inline-required-fields',
      type: 'WCAG 2.2 AA',
      title: 'Required fields marked',
      description: 'Required form fields are marked with aria-required="true".',
      status: 'success',
      quickFix: null
    }]
  };
  // Get the accessibility checks for the current active preview
  const accessibilityChecks = accessibilityChecksMap[activePreview] || [];
  return <div className={`h-full flex flex-col min-h-0 bg-white dark:bg-dark-card border-l border-gray-200 dark:border-dark-border transition-all duration-300 ${isMobileView ? 'w-full' : isExpanded ? 'w-full' : 'w-12'}`}>
      {isMobileView && onClose ?
    // Mobile header with close button
    <div className="right-pane-header sticky top-0 z-30 h-16 flex items-center justify-between px-6 border-b border-gray-200 dark:border-dark-border flex-shrink-0 bg-header-light dark:bg-header-dark transition-colors duration-200">
          <h2 className="text-sm font-medium text-gray-900 dark:text-gray-100 tracking-tight transition-colors duration-200">
            {activePreview.charAt(0).toUpperCase() + activePreview.slice(1)}{' '}
            Accessibility
          </h2>
          <button onClick={onClose} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200" aria-label="Close accessibility panel">
            <XIcon size={20} className="text-gray-500 dark:text-gray-400" />
          </button>
        </div> : isExpanded ?
    // Desktop expanded header
    <div className="right-pane-header sticky top-0 z-30 h-16 flex items-center justify-between px-6 border-b border-gray-200 dark:border-dark-border flex-shrink-0 bg-header-light dark:bg-header-dark transition-colors duration-200">
          <h2 className="text-sm font-medium text-gray-900 dark:text-gray-100 tracking-tight transition-colors duration-200">
            {activePreview.charAt(0).toUpperCase() + activePreview.slice(1)}{' '}
            Accessibility
          </h2>
          <button onClick={onToggleExpand} className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200" aria-label="Collapse sidebar">
            <ChevronLeftIcon size={20} className="text-gray-500 dark:text-gray-400" />
          </button>
        </div> :
    // Desktop collapsed state - changed to align to the left side
    <div className="right-pane-header sticky top-0 z-30 h-16 flex items-center justify-center border-b border-gray-200 dark:border-dark-border flex-shrink-0 bg-header-light dark:bg-header-dark transition-colors duration-200">
          <button onClick={onToggleExpand} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200" aria-label="Expand sidebar">
            <ChevronRightIcon size={20} className="text-gray-500 dark:text-gray-400" />
          </button>
        </div>}
      {/* Accessibility checks - with proper scrolling */}
      <div className="flex-1 px-6 py-6 overflow-y-auto min-h-0 w-full">
        <div className="space-y-6 w-full">
          {accessibilityChecks.length > 0 ? accessibilityChecks.map(check => <AccessibilityCheck key={check.id} id={check.id} type={check.type} title={check.title} description={check.description} status={check.status} quickFix={check.quickFix} isFixed={isFixApplied(check.id)} onApplyFix={() => onApplyFix(activePreview, check.id)} />) : <div className="text-center py-8 text-gray-500 dark:text-gray-400 transition-colors duration-200">
              No accessibility issues found for this preview.
            </div>}
        </div>
      </div>
    </div>;
};
export default RightPane;