# AI Assistant Prompt Panel

The Grafana LLM app now includes a **Global AI Assistant** that can be accessed from any page within Grafana. This feature provides an intelligent way to ask questions about your dashboards, metrics, and observability data.

## Features

### 🎯 **Global Accessibility**
- **Floating Button**: A floating AI assistant button appears in the bottom-right corner of every Grafana page
- **Keyboard Shortcut**: Press `Cmd+Shift+K` (Mac) or `Ctrl+Shift+K` (Windows/Linux) to open the prompt panel from anywhere
- **Context Awareness**: The AI assistant is aware of your current dashboard context for better responses

### 🧠 **Intelligent Analysis**
- **Dashboard Analysis**: Ask questions about spikes, anomalies, and trends in your current dashboard
- **Observability Insights**: Get explanations about metrics, logs, and system behavior
- **Root Cause Analysis**: Ask "Why did the spike happen?" and get actionable insights
- **Pattern Recognition**: Understand recurring issues and system patterns

### 💬 **Streaming Responses**
- Real-time streaming responses for immediate feedback
- Large language model for complex analysis and detailed explanations
- Contextual responses based on your current location in Grafana

## How to Use

### Opening the AI Assistant

1. **Floating Button**: Click the blue AI assistant button in the bottom-right corner
2. **Keyboard Shortcut**: Press `Cmd+Shift+K` (or `Ctrl+Shift+K` on Windows/Linux)
3. **Programmatic Access**: Use `window.grafanaLLMPrompt.open()` in the browser console

### Example Questions

#### Dashboard Analysis
- "Why did the CPU usage spike at 2 PM?"
- "Explain the recent error rate increase"
- "What caused the memory usage anomaly?"
- "Is this traffic pattern normal?"

#### General Observability
- "How do I troubleshoot high latency?"
- "What are common causes of database connection spikes?"
- "Explain this alert pattern"
- "How can I optimize this dashboard?"

### Using the Interface

1. **Open the Panel**: Use the floating button or keyboard shortcut
2. **Ask Your Question**: Type your question in the text area
3. **Send**: Click "Send" or use `Cmd+Enter` (Mac) / `Ctrl+Enter` (Windows/Linux)
4. **Get Response**: Watch the AI stream its response in real-time
5. **Clear**: Use the "Clear" button to start a new conversation

### Keyboard Shortcuts

- `Cmd+Shift+K` / `Ctrl+Shift+K`: Open AI Assistant
- `Cmd+Enter` / `Ctrl+Enter`: Send message
- `Escape`: Close the panel

## Context Awareness

The AI assistant automatically detects your current context:

- **Dashboard Pages**: Knows which dashboard you're viewing
- **Current Path**: Understands your location within Grafana
- **Time Context**: Can reference recent events and patterns

When you're on a dashboard page (URL contains `/d/`), the AI will include dashboard context in its analysis.

## Configuration

### Prerequisites
- Grafana LLM app must be installed and enabled
- LLM provider (OpenAI, Anthropic, or custom) must be configured
- The plugin will automatically check if the LLM service is available

### Settings
The AI Assistant inherits all settings from the main LLM app configuration:
- Model selection (uses LARGE model for complex analysis)
- API keys and authentication
- Provider settings

## Technical Details

### Architecture
- **Frontend**: React component with modal interface
- **Backend**: Grafana LLM app plugin with streaming support
- **Global Scope**: Mounted at the app level, accessible everywhere
- **Memory**: Stateless - each conversation is independent

### API Integration
- Uses the `@grafana/llm` frontend library
- Streaming chat completions via Grafana Live
- Automatic health checking and error handling
- Context injection for better responses

### Browser Support
- Works in all modern browsers that support Grafana
- Keyboard shortcuts use standard browser APIs
- Responsive design for different screen sizes

## Troubleshooting

### Common Issues

**"LLM service is not enabled or configured"**
- Go to Grafana → Administration → Plugins → LLM → Configuration
- Enable and configure your preferred LLM provider
- Save and test the configuration

**"Failed to check LLM service"**
- Check that the Grafana LLM app plugin is installed and enabled
- Verify network connectivity to your LLM provider
- Check the browser console for detailed error messages

**Floating button doesn't appear**
- Refresh the page after enabling the plugin
- Check if you're on the LLM app page itself (floating button is visible there)
- Ensure the plugin is properly loaded

**Keyboard shortcuts don't work**
- Make sure you're not in an input field when pressing the shortcut
- Try clicking on the page background first, then use the shortcut
- Check browser console for any JavaScript errors

### Debug Information
- Open browser developer tools (F12)
- Check the console for error messages
- Verify `window.grafanaLLMPrompt` object exists
- Check network requests to LLM endpoints

## Development

### Extending the Feature
The global prompt manager exposes methods for programmatic control:

```javascript
// Open the prompt panel
window.grafanaLLMPrompt.open();

// Close the prompt panel  
window.grafanaLLMPrompt.close();

// Check if panel is open
const isOpen = window.grafanaLLMPrompt.isOpen;
```

### Customization
The component supports customization through props:
- Hide floating button: `<GlobalPromptManager showFloatingButton={false} />`
- Custom styling through CSS classes
- Configurable keyboard shortcuts

---

## Support

For issues or feature requests related to the AI Assistant:
1. Check the troubleshooting section above
2. Verify your LLM app configuration
3. Report issues through the Grafana LLM app plugin channels
4. Include browser console logs and error messages in reports