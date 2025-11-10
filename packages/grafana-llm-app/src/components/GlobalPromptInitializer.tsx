let isInitialized = false;

// Simple HTML-based floating button that doesn't require ReactDOM
export const initializeGlobalPrompt = () => {
  // Only initialize once
  if (isInitialized) {
    return;
  }

  // Create floating button element
  const button = document.createElement('button');
  button.id = 'grafana-llm-floating-button';
  button.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 12H8.01M12 12H12.01M16 12H16.01M21 12C21 16.418 16.97 20 12 20C10.89 20 9.84 19.81 8.87 19.46L3 21L4.54 15.13C4.19 14.16 4 13.11 4 12C4 7.582 8.03 4 12 4C16.97 4 21 7.582 21 12Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
  
  // Style the button
  Object.assign(button.style, {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    zIndex: '9999',
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    border: 'none',
    background: '#1f77b4', // Grafana blue
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    transition: 'all 0.2s ease-in-out',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  });

  // Add hover effects
  button.addEventListener('mouseenter', () => {
    button.style.transform = 'scale(1.05)';
    button.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.2)';
  });

  button.addEventListener('mouseleave', () => {
    button.style.transform = 'scale(1)';
    button.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
  });

  button.addEventListener('mousedown', () => {
    button.style.transform = 'scale(0.95)';
  });

  button.addEventListener('mouseup', () => {
    button.style.transform = 'scale(1.05)';
  });

  // Add click handler to dispatch custom event
  button.addEventListener('click', () => {
    const event = new CustomEvent('openGrafanaLLMPrompt');
    window.dispatchEvent(event);
  });

  // Add to page
  document.body.appendChild(button);

  // Add keyboard shortcut
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'K') {
      e.preventDefault();
      const event = new CustomEvent('openGrafanaLLMPrompt');
      window.dispatchEvent(event);
    }
  });

  // Register global API
  (window as any).grafanaLLMPrompt = {
    open: () => {
      const event = new CustomEvent('openGrafanaLLMPrompt');
      window.dispatchEvent(event);
    },
    close: () => {
      const event = new CustomEvent('closeGrafanaLLMPrompt');
      window.dispatchEvent(event);
    }
  };

  isInitialized = true;
  console.log('Grafana LLM Global Prompt initialized');
};

export const cleanupGlobalPrompt = () => {
  const button = document.getElementById('grafana-llm-floating-button');
  if (button) {
    button.remove();
  }

  delete (window as any).grafanaLLMPrompt;
  isInitialized = false;
};
