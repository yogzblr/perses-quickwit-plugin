import { DatasourcePlugin } from '@perses-dev/plugin-system';
import { QuickwitDatasourceEditor } from './QuickwitDatasource';
import { QuickwitClient } from './client';

export const quickwitDatasourcePlugin: DatasourcePlugin = {
  id: 'QuickwitDatasource',

  // IMPORTANT: Pass context to client for proxy URL construction
  createClient: (spec, context) => new QuickwitClient(spec, context),

  OptionsEditorComponent: QuickwitDatasourceEditor,
};
