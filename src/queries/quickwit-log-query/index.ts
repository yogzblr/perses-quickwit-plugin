import { QueryPlugin } from '@perses-dev/plugin-system';
import { QuickwitLogQueryEditor } from './QuickwitLogQuery';
import { QuickwitLogQuerySpec, LogQueryResult, LogEntry } from './types';
import { QuickwitClient } from '../../datasources/quickwit/client';

export const quickwitLogQueryPlugin: QueryPlugin<QuickwitLogQuerySpec, LogQueryResult> = {
  id: 'QuickwitLogQuery',

  QueryEditorComponent: QuickwitLogQueryEditor,

  async execute(spec, context) {
    const client = context.datasource.client as QuickwitClient;

    // Build Elasticsearch query
    const esQuery: any = {
      query: spec.query || { match_all: {} },
      size: spec.size || 100,
      sort: spec.sort || [{ [spec.timeField || 'timestamp']: { order: 'desc' } }],
    };

    // Add time range filter
    if (context.timeRange) {
      const timeFilter = {
        range: {
          [spec.timeField || 'timestamp']: {
            gte: context.timeRange.start,
            lte: context.timeRange.end,
          },
        },
      };

      if (esQuery.query.bool) {
        if (!esQuery.query.bool.filter) {
          esQuery.query.bool.filter = [];
        }
        esQuery.query.bool.filter.push(timeFilter);
      } else {
        esQuery.query = {
          bool: {
            must: esQuery.query,
            filter: [timeFilter],
          },
        };
      }
    }

    // Add field filtering if specified
    if (spec.fields && spec.fields.length > 0) {
      esQuery._source = spec.fields;
    }

    // Execute search
    const response = await client.search(spec.index, esQuery);

    // Transform response
    const logs: LogEntry[] = response.hits.hits.map((hit: any) => ({
      timestamp: hit._source[spec.timeField || 'timestamp'],
      message: hit._source.message || JSON.stringify(hit._source),
      level: hit._source.level,
      ...hit._source,
    }));

    return {
      logs,
      total: response.hits.total.value,
    };
  },
};
