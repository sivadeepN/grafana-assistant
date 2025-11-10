import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useAsync } from 'react-use';
import { scan } from 'rxjs/operators';
import {
  Button,
  Spinner,
  useTheme2,
  IconButton,
  Alert,
  TextArea,
} from '@grafana/ui';
import { GrafanaTheme2 } from '@grafana/data';
import { css } from '@emotion/css';
import { llm } from '@grafana/llm';

interface PromptPanelProps {
  isOpen: boolean;
  onDismiss: () => void;
}

const getStyles = (theme: GrafanaTheme2) => ({
  overlay: css`
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 400px;
    max-height: 500px;
    background: ${theme.colors.background.primary};
    border: 1px solid ${theme.colors.border.medium};
    border-radius: ${theme.shape.radius.default};
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    z-index: 1001;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    
    @media (max-width: 480px) {
      width: calc(100vw - 40px);
      right: 20px;
      left: 20px;
    }
  `,
  header: css`
    padding: ${theme.spacing(1.5)};
    border-bottom: 1px solid ${theme.colors.border.weak};
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: ${theme.colors.background.secondary};
    min-height: 40px;
  `,
  title: css`
    margin: 0;
    font-size: ${theme.typography.bodySmall.fontSize};
    font-weight: ${theme.typography.fontWeightMedium};
    color: ${theme.colors.text.primary};
  `,
  content: css`
    padding: ${theme.spacing(2)};
    display: flex;
    flex-direction: column;
    gap: ${theme.spacing(1.5)};
    max-height: 420px;
    overflow-y: auto;
  `,
  responseArea: css`
    max-height: 200px;
    padding: ${theme.spacing(1.5)};
    background: ${theme.colors.background.secondary};
    border: 1px solid ${theme.colors.border.weak};
    border-radius: ${theme.shape.radius.default};
    overflow-y: auto;
    white-space: pre-wrap;
    font-family: ${theme.typography.fontFamilyMonospace};
    font-size: ${theme.typography.bodySmall.fontSize};
    line-height: 1.4;
    color: ${theme.colors.text.primary};
    word-wrap: break-word;
  `,
  inputContainer: css`
    display: flex;
    gap: ${theme.spacing(1)};
    align-items: flex-end;
  `,
  inputField: css`
    flex: 1;
    resize: none;
    min-height: 36px;
    max-height: 80px;
    font-size: ${theme.typography.bodySmall.fontSize};
  `,
  sendButton: css`
    min-width: 60px;
    height: 36px;
  `,
  loadingContainer: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(1)};
    color: ${theme.colors.text.secondary};
    font-size: ${theme.typography.bodySmall.fontSize};
  `,
  errorAlert: css`
    margin: 0;
  `,
});

export const PromptPanel: React.FC<PromptPanelProps> = ({ isOpen, onDismiss }) => {
  const theme = useTheme2();
  const styles = getStyles(theme);
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Reset state when panel closes
  useEffect(() => {
    if (!isOpen) {
      setInput('');
      setMessage('');
      setResponse('');
      setError(null);
      setIsStreaming(false);
    }
  }, [isOpen]);

  const { loading: checkingEnabled } = useAsync(async () => {
    if (!isOpen) {
      return;
    }
    
    try {
      const enabled = await llm.enabled();
      if (!enabled) {
        setError('LLM service is not enabled or configured. Please check the LLM app configuration.');
        return false;
      }
      setError(null);
      return true;
    } catch (err) {
      setError(`Failed to check LLM service: ${err instanceof Error ? err.message : 'Unknown error'}`);
      return false;
    }
  }, [isOpen]);

  const { loading: sendingMessage } = useAsync(async () => {
    if (message === '' || checkingEnabled === false) {
      return undefined;
    }

    setIsStreaming(true);
    setResponse('');
    setError(null);

    try {
      const enabled = await llm.enabled();
      if (!enabled) {
        setError('LLM service is not available');
        setIsStreaming(false);
        return undefined;
      }

      // Get current dashboard context if available
      const currentDashboard = window.location.pathname.includes('/d/') ? 
        `Current dashboard: ${window.location.pathname}` : 
        'No specific dashboard context available';

      // Stream the completions with accumulated content
      const stream = llm
        .streamChatCompletions({
          model: llm.Model.LARGE, // Use larger model for complex analysis
          messages: [
            {
              role: 'system',
              content: `You are a helpful Grafana observability assistant with deep knowledge of metrics, logs, and dashboard analysis. You can help analyze dashboard data, explain spikes, anomalies, and trends. ${currentDashboard}. When analyzing issues like spikes, consider common causes like increased traffic, system issues, configuration changes, or external factors. Provide actionable insights when possible.`
            },
            { role: 'user', content: message },
          ],
        })
        .pipe(
          // Accumulate the stream chunks into a single string
          scan((acc, delta) => acc + delta, '')
        );

      // Subscribe to the stream and update the response
      const subscription = stream.subscribe({
        next: (accumulatedResponse) => {
          setResponse(accumulatedResponse);
        },
        error: (err) => {
          setError(`Error: ${err.message}`);
          setIsStreaming(false);
        },
        complete: () => {
          setIsStreaming(false);
        }
      });

      return subscription;
    } catch (err) {
      setError(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
      setIsStreaming(false);
      return undefined;
    }
  }, [message, checkingEnabled]);

  const handleSubmit = useCallback(() => {
    if (input.trim() && !isStreaming && !sendingMessage) {
      setMessage(input.trim());
    }
  }, [input, isStreaming, sendingMessage]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  }, [handleSubmit]);

  const handleClear = useCallback(() => {
    setInput('');
    setMessage('');
    setResponse('');
    setError(null);
    setIsStreaming(false);
  }, []);

  if (!isOpen) {
    return null;
  }

  const isLoading = checkingEnabled || sendingMessage || isStreaming;

  return (
    <div className={styles.overlay}>
      <div className={styles.header}>
        <h4 className={styles.title}>AI Assistant</h4>
        <IconButton name="times" onClick={onDismiss} aria-label="Close" size="sm" />
      </div>

      <div className={styles.content}>
        {/* Response Area - Show above input */}
        {(response || isLoading) && (
          <div className={styles.responseArea}>
            {response || (isLoading ? (
              <div className={styles.loadingContainer}>
                <Spinner size="sm" />
                <span>
                  {checkingEnabled ? 'Checking LLM service...' : 
                   sendingMessage ? 'Sending message...' : 
                   'Generating response...'}
                </span>
              </div>
            ) : (
              <span style={{ color: theme.colors.text.secondary }}>
                Response will appear here...
              </span>
            ))}
          </div>
        )}

        {/* Error Display */}
        {error && (
          <Alert title="" severity="error" className={styles.errorAlert}>
            {error}
          </Alert>
        )}

        {/* Input Area */}
        <div className={styles.inputContainer}>
          <TextArea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.currentTarget.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about dashboards, metrics, or observability..."
            className={styles.inputField}
            disabled={isLoading}
            rows={1}
          />
          <Button 
            onClick={handleSubmit} 
            disabled={!input.trim() || isLoading}
            className={styles.sendButton}
            size="sm"
          >
            {isLoading ? <Spinner size="sm" /> : 'Send'}
          </Button>
        </div>

        {/* Clear button - only show if there's content */}
        {(response || input) && (
          <Button 
            variant="secondary" 
            onClick={handleClear} 
            disabled={isLoading}
            size="sm"
            fill="text"
          >
            Clear
          </Button>
        )}
      </div>
    </div>
  );
};
