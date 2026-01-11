import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],
  source: {
    entry: {
      index: './src/index.ts',
    },
  },
  output: {
    target: 'web',
    distPath: {
      root: 'dist',
    },
    filename: {
      js: '[name].js',
    },
    externals: {
      react: 'React',
      'react-dom': 'ReactDOM',
      '@perses-dev/plugin-system': 'PersesPluginSystem',
      '@perses-dev/components': 'PersesComponents',
    },
    library: {
      type: 'umd',
      name: 'QuickwitPlugin',
    },
  },
  performance: {
    chunkSplit: {
      strategy: 'all-in-one',
    },
  },
});
