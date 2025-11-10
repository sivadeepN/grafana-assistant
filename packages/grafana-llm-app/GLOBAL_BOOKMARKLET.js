/**
 * Global Grafana LLM Prompt Bookmarklet
 * 
 * This script can be added as a bookmark to make the LLM prompt panel
 * available on any Grafana page, not just the LLM app page.
 * 
 * To use:
 * 1. Copy this entire script
 * 2. Create a new bookmark in your browser
 * 3. Set the URL to: javascript:(function(){...paste script here...})();
 * 4. Click the bookmark on any Grafana page to open the AI Assistant
 */

(function() {
  'use strict';
  
  // Check if we're on a Grafana page
  if (!window.location.host.includes('localhost:3000') && !document.querySelector('[data-testid="grafana-app"]')) {
    alert('This bookmarklet is designed for Grafana pages');
    return;
  }
  
  // Check if the prompt panel is already loaded
  if (window.grafanaLLMPromptBookmarklet) {
    window.grafanaLLMPromptBookmarklet.toggle();
    return;
  }
  
  // Create the prompt panel HTML
  const promptPanelHTML = `
    <div id="grafana-llm-prompt-overlay" style="
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.5);
      z-index: 9999;
      display: none;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        background: white;
        border-radius: 8px;
        width: 90vw;
        max-width: 800px;
        height: 80vh;
        max-height: 600px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        display: flex;
        flex-direction: column;
      ">
        <div style="
          padding: 20px;
          border-bottom: 1px solid #e1e8ed;
          display: flex;
          align-items: center;
          justify-content: space-between;
        ">
          <h3 style="margin: 0; color: #1f2937;">Grafana AI Assistant</h3>
          <button onclick="window.grafanaLLMPromptBookmarklet.close()" style="
            background: none;
            border: none;
            font-size: 24px;
            cursor: pointer;
            color: #6b7280;
          ">&times;</button>
        </div>
        <div style="
          padding: 20px;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 16px;
        ">
          <div>
            <label style="display: block; margin-bottom: 8px; font-weight: 500;">
              Ask about your dashboards, metrics, or any observability question:
            </label>
            <textarea 
              id="grafana-llm-input"
              placeholder="E.g., 'Why did the CPU usage spike at 2 PM?' or 'Explain the recent error rate increase'"
              style="
                width: 100%;
                min-height: 80px;
                padding: 12px;
                border: 1px solid #d1d5db;
                border-radius: 4px;
                resize: vertical;
                font-family: inherit;
              "
            ></textarea>
          </div>
          <div style="flex: 1; display: flex; flex-direction: column;">
            <label style="display: block; margin-bottom: 8px; font-weight: 500;">Response:</label>
            <div id="grafana-llm-response" style="
              flex: 1;
              padding: 16px;
              background: #f9fafb;
              border: 1px solid #d1d5db;
              border-radius: 4px;
              overflow-y: auto;
              white-space: pre-wrap;
              font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
              font-size: 14px;
              line-height: 1.5;
              color: #374151;
            ">Response will appear here...</div>
          </div>
        </div>
        <div style="
          padding: 20px;
          border-top: 1px solid #e1e8ed;
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        ">
          <button onclick="window.grafanaLLMPromptBookmarklet.clear()" style="
            background: #f3f4f6;
            border: 1px solid #d1d5db;
            color: #374151;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
          ">Clear</button>
          <button onclick="window.grafanaLLMPromptBookmarklet.send()" style="
            background: #3b82f6;
            border: 1px solid #3b82f6;
            color: white;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
          ">Send</button>
        </div>
      </div>
    </div>
    
    <button id="grafana-llm-floating-button" onclick="window.grafanaLLMPromptBookmarklet.open()" style="
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 9998;
      background: #3b82f6;
      border: none;
      border-radius: 50%;
      width: 60px;
      height: 60px;
      color: white;
      font-size: 24px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      transition: all 0.2s ease-in-out;
    " title="Open AI Assistant (Bookmarklet)">🤖</button>
  `;
  
  // Add the HTML to the page
  document.body.insertAdjacentHTML('beforeend', promptPanelHTML);
  
  // Global API
  window.grafanaLLMPromptBookmarklet = {
    open: function() {
      document.getElementById('grafana-llm-prompt-overlay').style.display = 'flex';
      setTimeout(() => document.getElementById('grafana-llm-input').focus(), 100);
    },
    
    close: function() {
      document.getElementById('grafana-llm-prompt-overlay').style.display = 'none';
    },
    
    toggle: function() {
      const overlay = document.getElementById('grafana-llm-prompt-overlay');
      if (overlay.style.display === 'none' || overlay.style.display === '') {
        this.open();
      } else {
        this.close();
      }
    },
    
    clear: function() {
      document.getElementById('grafana-llm-input').value = '';
      document.getElementById('grafana-llm-response').textContent = 'Response will appear here...';
    },
    
    send: async function() {
      const input = document.getElementById('grafana-llm-input').value.trim();
      const responseDiv = document.getElementById('grafana-llm-response');
      
      if (!input) return;
      
      responseDiv.textContent = 'Sending request...';
      
      try {
        // Get current dashboard context
        const currentDashboard = window.location.pathname.includes('/d/') ? 
          `Current dashboard: ${window.location.pathname}` : 
          'No specific dashboard context available';
          
        // Make request to LLM API
        const response = await fetch('/api/plugins/grafana-llm-app/resources/llm/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messages: [
              {
                role: 'system',
                content: `You are a helpful Grafana observability assistant with deep knowledge of metrics, logs, and dashboard analysis. You can help analyze dashboard data, explain spikes, anomalies, and trends. ${currentDashboard}. When analyzing issues like spikes, consider common causes like increased traffic, system issues, configuration changes, or external factors. Provide actionable insights when possible.`
              },
              { role: 'user', content: input }
            ],
            stream: false
          })
        });
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || 'No response received';
        responseDiv.textContent = content;
        
      } catch (error) {
        responseDiv.textContent = `Error: ${error.message}\\n\\nTroubleshooting:\\n1. Make sure the Grafana LLM app plugin is installed and configured\\n2. Check that an LLM provider (OpenAI, Anthropic, etc.) is set up\\n3. Verify you have the necessary permissions\\n4. Try refreshing the page and using the bookmarklet again`;
      }
    }
  };
  
  // Keyboard shortcuts
  document.addEventListener('keydown', function(e) {
    // Cmd+Shift+K or Ctrl+Shift+K to open
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'K') {
      e.preventDefault();
      window.grafanaLLMPromptBookmarklet.open();
    }
    
    // Escape to close
    if (e.key === 'Escape') {
      window.grafanaLLMPromptBookmarklet.close();
    }
    
    // Cmd+Enter or Ctrl+Enter to send (when focused in textarea)
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && e.target.id === 'grafana-llm-input') {
      e.preventDefault();
      window.grafanaLLMPromptBookmarklet.send();
    }
  });
  
  console.log('Grafana LLM Prompt Panel loaded! Use Cmd+Shift+K (Mac) or Ctrl+Shift+K (Windows/Linux) to open.');
  
})();