export interface QuickwitDatasourceSpec {
  // Direct URL - browser connects directly to Quickwit
  // Used when: user explicitly sets this OR no proxy config
  directUrl?: string;

  // Proxy configuration - Perses server proxies requests
  // Used when: proxy is configured OR directUrl not set
  proxy?: {
    kind: 'HTTPProxy';
    spec: {
      url: string;  // Backend URL (e.g., http://quickwit-internal:7280)
      headers?: Record<string, string>;  // Custom headers (auth, etc.)
      secret?: string;  // Reference to Perses secret
    };
  };

  defaultIndex?: string;
  timeField?: string;
  tls?: {
    insecureSkipVerify?: boolean;
    caCertificate?: string;
  };
  timeout?: number;
}

// Context passed by Perses to datasource client
export interface DatasourceContext {
  datasourceRef: {
    kind: 'Datasource' | 'GlobalDatasource';
    metadata: {
      name: string;
      project?: string;  // Required for 'Datasource', not for 'GlobalDatasource'
    };
  };
}

export interface QuickwitHealthResponse {
  status: 'ok' | 'error';
  version?: string;
}

export interface QuickwitIndexInfo {
  index_id: string;
  index_config?: {
    doc_mapping?: {
      field_mappings?: Array<{
        name: string;
        type: string;
      }>;
    };
  };
}

export interface QuickwitSearchResponse<T = any> {
  hits: {
    total: {
      value: number;
      relation: string;
    };
    hits: Array<{
      _index: string;
      _id: string;
      _score: number;
      _source: T;
    }>;
  };
  aggregations?: Record<string, any>;
}
