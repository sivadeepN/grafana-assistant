import { AppPlugin } from '@grafana/data';

import { AppWrapper } from './components/AppWrapper';
import { AppConfig } from './components/AppConfig';
import { initializeGlobalPrompt } from './components/GlobalPromptInitializer';

// Initialize the global prompt as soon as the module loads
// This ensures the floating button is available on all Grafana pages
initializeGlobalPrompt();

export const plugin = new AppPlugin<{}>().setRootPage(AppWrapper).addConfigPage({
  title: 'Configuration',
  icon: 'cog',
  body: AppConfig,
  id: 'configuration',
});
