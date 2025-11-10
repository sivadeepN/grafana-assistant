import React, { useState, useEffect } from 'react';
import { PromptPanel } from './PromptPanel';
import { useTheme2 } from '@grafana/ui';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';

const getStyles = (theme: GrafanaTheme2) => ({
  floatingButton: css`
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 1000;
    background: ${theme.colors.primary.main} !important;
    border: 2px solid ${theme.colors.primary.border} !important;
    border-radius: 50%;
    width: 60px;
    height: 60px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    cursor: pointer !important;
    transition: all 0.2s ease-in-out;
    color: white;
    font-size: 14px;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      transform: scale(1.05);
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
    }

    &:active {
      transform: scale(0.95);
    }
  `,
  visuallyHidden: css`
    position: absolute !important;
    clip: rect(1px, 1px, 1px, 1px) !important;
    padding: 0 !important;
    border: 0 !important;
    height: 1px !important;
    width: 1px !important;
    overflow: hidden !important;
  `,
});

interface GlobalPromptManagerProps {
  /** Whether to show the floating button. Defaults to true. */
  showFloatingButton?: boolean;
}

export const GlobalPromptManager: React.FC<GlobalPromptManagerProps> = ({ 
  showFloatingButton = true 
}) => {
  const theme = useTheme2();
  const styles = getStyles(theme);
  const [isPromptOpen, setIsPromptOpen] = useState(false);

  const openPrompt = () => {
    setIsPromptOpen(true);
  };
  const closePrompt = () => {
    setIsPromptOpen(false);
  };

  // Register global keyboard shortcut and custom event listeners
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Cmd+Shift+K or Ctrl+Shift+K
      if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key === 'K') {
        event.preventDefault();
        openPrompt();
      }
      // Escape to close
      if (event.key === 'Escape' && isPromptOpen) {
        event.preventDefault();
        closePrompt();
      }
    };

    const handleOpenEvent = () => {
      openPrompt();
    };

    const handleCloseEvent = () => {
      closePrompt();
    };

    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('openGrafanaLLMPrompt', handleOpenEvent);
    window.addEventListener('closeGrafanaLLMPrompt', handleCloseEvent);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('openGrafanaLLMPrompt', handleOpenEvent);
      window.removeEventListener('closeGrafanaLLMPrompt', handleCloseEvent);
    };
  }, [isPromptOpen]);

  // Register global method for programmatic access
  useEffect(() => {
    // Add a global method to open the prompt panel
    (window as any).grafanaLLMPrompt = {
      open: openPrompt,
      close: closePrompt,
      isOpen: isPromptOpen,
    };

    // Cleanup
    return () => {
      delete (window as any).grafanaLLMPrompt;
    };
  }, [isPromptOpen]);

  return (
    <>
      {showFloatingButton && (
        <button 
          className={styles.floatingButton}
          onClick={openPrompt}
          title="Open AI Assistant (Cmd+Shift+K)"
          aria-label="Open AI Assistant"
        >
          AI
        </button>
      )}
      
      <PromptPanel 
        isOpen={isPromptOpen}
        onDismiss={closePrompt}
      />
      
      {/* Provide screen reader announcement for keyboard shortcut */}
      <div className={styles.visuallyHidden} aria-live="polite">
        {isPromptOpen ? 'AI Assistant panel opened' : ''}
      </div>
    </>
  );
};

// Export a singleton instance for global access
export const globalPromptManager = {
  openPrompt: () => {
    const grafanaLLM = (window as any).grafanaLLMPrompt;
    if (grafanaLLM) {
      grafanaLLM.open();
    } else {
      console.warn('Grafana LLM prompt panel not initialized');
    }
  },
  closePrompt: () => {
    const grafanaLLM = (window as any).grafanaLLMPrompt;
    if (grafanaLLM) {
      grafanaLLM.close();
    }
  },
  isOpen: () => {
    const grafanaLLM = (window as any).grafanaLLMPrompt;
    return grafanaLLM ? grafanaLLM.isOpen : false;
  },
};
