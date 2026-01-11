import { PluginRegistry } from '@perses-dev/plugin-system';
import { quickwitDatasourcePlugin } from './datasources/quickwit';
import { quickwitLogQueryPlugin } from './queries/quickwit-log-query';
import { quickwitTimeSeriesQueryPlugin } from './queries/quickwit-timeseries-query';

export function registerQuickwitPlugins(registry: PluginRegistry) {
  // Register datasource plugin
  registry.registerDatasourcePlugin(quickwitDatasourcePlugin);

  // Register query plugins
  registry.registerQueryPlugin(quickwitLogQueryPlugin);
  registry.registerQueryPlugin(quickwitTimeSeriesQueryPlugin);
}

// Auto-register plugins when loaded
if (typeof window !== 'undefined' && (window as any).PersesPluginRegistry) {
  registerQuickwitPlugins((window as any).PersesPluginRegistry);
}

// Export plugins for manual registration
export {
  quickwitDatasourcePlugin,
  quickwitLogQueryPlugin,
  quickwitTimeSeriesQueryPlugin,
};
