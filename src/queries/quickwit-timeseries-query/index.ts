import { QueryPlugin } from '@perses-dev/plugin-system';
import { QuickwitTimeSeriesQueryEditor } from './QuickwitTimeSeriesQuery';
import {
  QuickwitTimeSeriesQuerySpec,
  TimeSeriesData,
  ElasticsearchAggregationResponse,
} from './types';
import { QuickwitClient } from '../../datasources/quickwit/client';
import {
  buildTimeSeriesQuery,
  buildFilterQuery,
  transformToTimeSeries,
} from './transform';

export const quickwitTimeSeriesQueryPlugin: QueryPlugin<
  QuickwitTimeSeriesQuerySpec,
  TimeSeriesData
> = {
  id: 'QuickwitTimeSeriesQuery',

  QueryEditorComponent: QuickwitTimeSeriesQueryEditor,

  async execute(spec, context) {
    const client = context.datasource.client as QuickwitClient;

    // Build aggregation query
    const aggs = buildTimeSeriesQuery(
      spec.timeField || 'timestamp',
      spec.metric,
      spec.interval || 'auto',
      spec.groupBy?.field,
      spec.groupBy?.limit
    );

    // Build base query with filters
    let baseQuery = spec.query || { match_all: {} };
    if (spec.filters && spec.filters.length > 0) {
      const filterQuery = buildFilterQuery(spec.filters);
      baseQuery = {
        bool: {
          must: [baseQuery, filterQuery],
        },
      };
    }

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

      if (baseQuery.bool) {
        if (!baseQuery.bool.filter) {
          baseQuery.bool.filter = [];
        }
        baseQuery.bool.filter.push(timeFilter);
      } else {
        baseQuery = {
          bool: {
            must: baseQuery,
            filter: [timeFilter],
          },
        };
      }
    }

    // Build complete Elasticsearch query
    const esQuery = {
      query: baseQuery,
      size: 0, // We only need aggregations
      aggs,
    };

    // Execute search
    const response = await client.search<ElasticsearchAggregationResponse>(
      spec.index,
      esQuery
    );

    // Transform to time series format
    return transformToTimeSeries(response, spec.metric, !!spec.groupBy);
  },
};
