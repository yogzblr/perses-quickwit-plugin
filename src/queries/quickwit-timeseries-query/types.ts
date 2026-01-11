export interface QuickwitTimeSeriesQuerySpec {
  datasource: {
    kind: 'QuickwitDatasource';
    name: string;
  };
  index: string;
  timeField?: string;
  metric: MetricSpec;
  groupBy?: GroupBySpec;
  query?: Record<string, any>;
  filters?: Filter[];
  interval?: string;
}

export interface MetricSpec {
  type: 'count' | 'sum' | 'avg' | 'min' | 'max' | 'cardinality';
  field?: string;
  label?: string;
}

export interface GroupBySpec {
  field: string;
  limit?: number;
}

export interface Filter {
  field: string;
  operator: '=' | '!=' | '>' | '>=' | '<' | '<=' | 'contains' | '!contains';
  value: string | number | boolean;
}

export interface TimeSeriesData {
  series: TimeSeries[];
}

export interface TimeSeries {
  name: string;
  data: DataPoint[];
}

export interface DataPoint {
  timestamp: number;
  value: number;
}

export interface ElasticsearchAggregationResponse {
  aggregations?: {
    time_buckets?: {
      buckets: Array<{
        key: number;
        doc_count: number;
        [key: string]: any;
      }>;
    };
    group_by?: {
      buckets: Array<{
        key: string;
        doc_count: number;
        time_buckets?: {
          buckets: Array<{
            key: number;
            doc_count: number;
            [key: string]: any;
          }>;
        };
      }>;
    };
  };
}
