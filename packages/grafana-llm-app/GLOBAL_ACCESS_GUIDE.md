# Making the AI Assistant Truly Global

## Current Limitation

The floating button currently **only appears on the LLM app page** (`http://localhost:3000/plugins/grafana-llm-app`) because Grafana app plugins only run when their specific pages are loaded.

When you visit other pages like:
- `http://localhost:3000/explore`
- `http://localhost:3000/dashboards` 
- `http://localhost:3000/d/dashboard-id`

The LLM app plugin is not active, so the floating button doesn't appear.

## Solutions

### Solution 1: Use the LLM App Page (Current Implementation)

**✅ Works now**: Visit `http://localhost:3000/plugins/grafana-llm-app` and you'll see the floating button.

**Pros:**
- Clean integration with Grafana's plugin system
- Professional UI matching Grafana's design
- Full streaming support
- Proper error handling

**Cons:**
- Only available on the LLM app page
- Not truly "global"

### Solution 2: Global Bookmarklet (Recommended for Global Access)

I've created a bookmarklet that works on **any Grafana page**:

#### Setup Instructions:

1. **Copy the bookmarklet code**:
   ```javascript
   javascript:(function(){'use strict';if(!window.location.host.includes('localhost:3000')&&!document.querySelector('[data-testid="grafana-app"]')){alert('This bookmarklet is designed for Grafana pages');return}if(window.grafanaLLMPromptBookmarklet){window.grafanaLLMPromptBookmarklet.toggle();return}const promptPanelHTML=`<div id="grafana-llm-prompt-overlay" style="position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.5);z-index:9999;display:none;align-items:center;justify-content:center;"><div style="background:white;border-radius:8px;width:90vw;max-width:800px;height:80vh;max-height:600px;box-shadow:0 4px 20px rgba(0,0,0,0.3);display:flex;flex-direction:column;"><div style="padding:20px;border-bottom:1px solid #e1e8ed;display:flex;align-items:center;justify-content:space-between;"><h3 style="margin:0;color:#1f2937;">Grafana AI Assistant</h3><button onclick="window.grafanaLLMPromptBookmarklet.close()" style="background:none;border:none;font-size:24px;cursor:pointer;color:#6b7280;">&times;</button></div><div style="padding:20px;flex:1;display:flex;flex-direction:column;gap:16px;"><div><label style="display:block;margin-bottom:8px;font-weight:500;">Ask about your dashboards, metrics, or any observability question:</label><textarea id="grafana-llm-input" placeholder="E.g., 'Why did the CPU usage spike at 2 PM?' or 'Explain the recent error rate increase'" style="width:100%;min-height:80px;padding:12px;border:1px solid #d1d5db;border-radius:4px;resize:vertical;font-family:inherit;"></textarea></div><div style="flex:1;display:flex;flex-direction:column;"><label style="display:block;margin-bottom:8px;font-weight:500;">Response:</label><div id="grafana-llm-response" style="flex:1;padding:16px;background:#f9fafb;border:1px solid #d1d5db;border-radius:4px;overflow-y:auto;white-space:pre-wrap;font-family:'Monaco','Menlo','Ubuntu Mono',monospace;font-size:14px;line-height:1.5;color:#374151;">Response will appear here...</div></div></div><div style="padding:20px;border-top:1px solid #e1e8ed;display:flex;justify-content:flex-end;gap:12px;"><button onclick="window.grafanaLLMPromptBookmarklet.clear()" style="background:#f3f4f6;border:1px solid #d1d5db;color:#374151;padding:8px 16px;border-radius:4px;cursor:pointer;">Clear</button><button onclick="window.grafanaLLMPromptBookmarklet.send()" style="background:#3b82f6;border:1px solid #3b82f6;color:white;padding:8px 16px;border-radius:4px;cursor:pointer;">Send</button></div></div></div><button id="grafana-llm-floating-button" onclick="window.grafanaLLMPromptBookmarklet.open()" style="position:fixed;bottom:20px;right:20px;z-index:9998;background:#3b82f6;border:none;border-radius:50%;width:60px;height:60px;color:white;font-size:24px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.15);transition:all 0.2s ease-in-out;" title="Open AI Assistant (Bookmarklet)">🤖</button>`;document.body.insertAdjacentHTML('beforeend',promptPanelHTML);window.grafanaLLMPromptBookmarklet={open:function(){document.getElementById('grafana-llm-prompt-overlay').style.display='flex';setTimeout(()=>document.getElementById('grafana-llm-input').focus(),100)},close:function(){document.getElementById('grafana-llm-prompt-overlay').style.display='none'},toggle:function(){const overlay=document.getElementById('grafana-llm-prompt-overlay');if(overlay.style.display==='none'||overlay.style.display===''){this.open()}else{this.close()}},clear:function(){document.getElementById('grafana-llm-input').value='';document.getElementById('grafana-llm-response').textContent='Response will appear here...'},send:async function(){const input=document.getElementById('grafana-llm-input').value.trim();const responseDiv=document.getElementById('grafana-llm-response');if(!input)return;responseDiv.textContent='Sending request...';try{const currentDashboard=window.location.pathname.includes('/d/')?`Current dashboard: ${window.location.pathname}`:'No specific dashboard context available';const response=await fetch('/api/plugins/grafana-llm-app/resources/llm/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'system',content:`You are a helpful Grafana observability assistant with deep knowledge of metrics, logs, and dashboard analysis. You can help analyze dashboard data, explain spikes, anomalies, and trends. ${currentDashboard}. When analyzing issues like spikes, consider common causes like increased traffic, system issues, configuration changes, or external factors. Provide actionable insights when possible.`},{role:'user',content:input}],stream:false})});if(!response.ok){throw new Error(`HTTP ${response.status}: ${response.statusText}`)}const data=await response.json();const content=data.choices?.[0]?.message?.content||'No response received';responseDiv.textContent=content}catch(error){responseDiv.textContent=`Error: ${error.message}\n\nTroubleshooting:\n1. Make sure the Grafana LLM app plugin is installed and configured\n2. Check that an LLM provider (OpenAI, Anthropic, etc.) is set up\n3. Verify you have the necessary permissions\n4. Try refreshing the page and using the bookmarklet again`}}};document.addEventListener('keydown',function(e){if((e.metaKey||e.ctrlKey)&&e.shiftKey&&e.key==='K'){e.preventDefault();window.grafanaLLMPromptBookmarklet.open()}if(e.key==='Escape'){window.grafanaLLMPromptBookmarklet.close()}if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&e.target.id==='grafana-llm-input'){e.preventDefault();window.grafanaLLMPromptBookmarklet.send()}});console.log('Grafana LLM Prompt Panel loaded! Use Cmd+Shift+K (Mac) or Ctrl+Shift+K (Windows/Linux) to open.')})();
   ```

2. **Create a bookmark**:
   - Right-click your browser's bookmark bar
   - Select "Add page" or "Add bookmark"
   - Name: "Grafana AI Assistant"
   - URL: Paste the javascript code above

3. **Use it**:
   - Go to any Grafana page (e.g., `http://localhost:3000/explore`)
   - Click the "Grafana AI Assistant" bookmark
   - You'll see the floating button and can use the AI assistant!

#### Features:
- **✅ Works on ANY Grafana page** (`/explore`, `/dashboards`, etc.)
- **✅ Floating button appears**
- **✅ Keyboard shortcuts**: `Cmd+Shift+K` (Mac) or `Ctrl+Shift+K` (Windows/Linux)
- **✅ Context awareness**: Knows which dashboard you're on
- **✅ Professional UI**
- **✅ Direct API calls** to the LLM service

### Solution 3: Browser Extension (Advanced)

For the most seamless experience, you could create a browser extension that:
- Automatically injects the AI assistant on all Grafana pages
- Runs without needing to click a bookmarklet
- Can be shared with your team

## Current Status Summary

| Location | Floating Button Visible | Method |
|----------|------------------------|---------|
| `/plugins/grafana-llm-app` | ✅ Yes | Built-in plugin |
| `/explore` | ❌ No | Use bookmarklet |
| `/dashboards` | ❌ No | Use bookmarklet |
| `/d/dashboard-id` | ❌ No | Use bookmarklet |
| Any other page | ❌ No | Use bookmarklet |

## Recommendation

1. **For testing**: Use the LLM app page (`/plugins/grafana-llm-app`) where the button works natively
2. **For global access**: Set up the bookmarklet - it takes 30 seconds and works everywhere
3. **For team deployment**: Consider creating a browser extension or modifying Grafana's template

The bookmarklet solution gives you the best of both worlds: a truly global AI assistant that works on any Grafana page!