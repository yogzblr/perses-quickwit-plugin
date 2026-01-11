export interface QuickwitLogQuerySpec {
  datasource: {
    kind: 'QuickwitDatasource';
    name: string;
  };
  index: string;
  query?: Record<string, any>;
  fields?: string[];
  timeField?: string;
  size?: number;
  sort?: Array<Record<string, 'asc' | 'desc' | { order: 'asc' | 'desc' }>>;
  filters?: Filter[];
}

export interface Filter {
  field: string;
  operator: '=' | '!=' | '>' | '>=' | '<' | '<=' | 'contains' | '!contains';
  value: string | number | boolean;
}

export interface LogEntry {
  timestamp: string;
  message: string;
  level?: string;
  [key: string]: any;
}

export interface LogQueryResult {
  logs: LogEntry[];
  total: number;
}
