import {
  ElasticsearchAggregationResponse,
  TimeSeriesData,
  TimeSeries,
  DataPoint,
  MetricSpec,
} from './types';

/**
 * Transform Elasticsearch aggregation response to Perses TimeSeries format
 */
export function transformToTimeSeries(
  response: ElasticsearchAggregationResponse,
  metric: MetricSpec,
  hasGroupBy: boolean
): TimeSeriesData {
  const series: TimeSeries[] = [];

  if (!response.aggregations) {
    return { series: [] };
  }

  if (hasGroupBy && response.aggregations.group_by) {
    // Grouped time series - one series per group
    for (const bucket of response.aggregations.group_by.buckets) {
      const seriesName = bucket.key;
      const data = extractDataPoints(bucket.time_buckets?.buckets || [], metric);

      series.push({
        name: seriesName,
        data,
      });
    }
  } else if (response.aggregations.time_buckets) {
    // Single time series - no grouping
    const data = extractDataPoints(response.aggregations.time_buckets.buckets, metric);

    series.push({
      name: metric.label || metric.type,
      data,
    });
  }

  return { series };
}

/**
 * Extract data points from time buckets
 */
function extractDataPoints(
  buckets: Array<{ key: number; doc_count: number; [key: string]: any }>,
  metric: MetricSpec
): DataPoint[] {
  return buckets.map((bucket) => ({
    timestamp: bucket.key,
    value: extractMetricValue(bucket, metric),
  }));
}

/**
 * Extract metric value from bucket based on metric type
 */
function extractMetricValue(
  bucket: { key: number; doc_count: number; [key: string]: any },
  metric: MetricSpec
): number {
  switch (metric.type) {
    case 'count':
      return bucket.doc_count;

    case 'sum':
    case 'avg':
    case 'min':
    case 'max':
      // These metrics are stored in a sub-aggregation named after the metric type
      const metricAgg = bucket[`metric_${metric.type}`];
      return metricAgg?.value ?? 0;

    case 'cardinality':
      const cardinalityAgg = bucket.metric_cardinality;
      return cardinalityAgg?.value ?? 0;

    default:
      return 0;
  }
}

/**
 * Build Elasticsearch aggregation query for time series
 */
export function buildTimeSeriesQuery(
  timeField: string,
  metric: MetricSpec,
  interval: string,
  groupByField?: string,
  groupByLimit?: number
): any {
  const aggs: any = {
    time_buckets: {
      date_histogram: {
        field: timeField,
        interval: interval === 'auto' ? '1m' : interval,
        min_doc_count: 0,
      },
    },
  };

  // Add metric aggregation if not count
  if (metric.type !== 'count') {
    const metricAgg: any = {};

    if (metric.type === 'cardinality') {
      metricAgg[`metric_${metric.type}`] = {
        cardinality: {
          field: metric.field,
        },
      };
    } else {
      metricAgg[`metric_${metric.type}`] = {
        [metric.type]: {
          field: metric.field,
        },
      };
    }

    aggs.time_buckets.aggs = metricAgg;
  }

  // Add groupBy if specified
  if (groupByField) {
    return {
      group_by: {
        terms: {
          field: groupByField,
          size: groupByLimit || 10,
        },
        aggs,
      },
    };
  }

  return aggs;
}

/**
 * Build filter query from filters array
 */
export function buildFilterQuery(
  filters: Array<{
    field: string;
    operator: string;
    value: string | number | boolean;
  }>
): any {
  if (!filters || filters.length === 0) {
    return { match_all: {} };
  }

  const must: any[] = [];

  for (const filter of filters) {
    switch (filter.operator) {
      case '=':
        must.push({ term: { [filter.field]: filter.value } });
        break;
      case '!=':
        must.push({ bool: { must_not: { term: { [filter.field]: filter.value } } } });
        break;
      case '>':
        must.push({ range: { [filter.field]: { gt: filter.value } } });
        break;
      case '>=':
        must.push({ range: { [filter.field]: { gte: filter.value } } });
        break;
      case '<':
        must.push({ range: { [filter.field]: { lt: filter.value } } });
        break;
      case '<=':
        must.push({ range: { [filter.field]: { lte: filter.value } } });
        break;
      case 'contains':
        must.push({ match: { [filter.field]: filter.value } });
        break;
      case '!contains':
        must.push({ bool: { must_not: { match: { [filter.field]: filter.value } } } });
        break;
    }
  }

  return must.length === 1 ? must[0] : { bool: { must } };
}
