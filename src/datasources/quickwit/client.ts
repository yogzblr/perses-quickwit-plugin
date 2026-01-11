import { DatasourceClient } from '@perses-dev/plugin-system';
import { QuickwitDatasourceSpec, DatasourceContext } from './types';

export class QuickwitClient implements DatasourceClient {
  private baseUrl: string;
  private headers: Record<string, string>;
  private timeout: number;
  private useProxy: boolean;

  constructor(spec: QuickwitDatasourceSpec, context?: DatasourceContext) {
    this.timeout = (spec.timeout || 30) * 1000;

    // STEP 1: Determine mode (proxy vs direct)
    this.useProxy = this.shouldUseProxy(spec);

    // STEP 2: Configure based on mode
    if (this.useProxy) {
      if (!context) {
        throw new Error('Context required for proxy mode');
      }
      // Proxy mode: build Perses proxy URL
      this.baseUrl = this.buildProxyUrl(context);
      this.headers = {
        'Content-Type': 'application/json',
      };
    } else if (spec.directUrl) {
      // Direct mode: use provided URL
      this.baseUrl = spec.directUrl;
      this.headers = {
        'Content-Type': 'application/json',
        ...spec.proxy?.spec?.headers,
      };
    } else {
      throw new Error('Either directUrl or proxy configuration must be provided');
    }
  }

  /**
   * Determine if proxy mode should be used
   * LOGIC: Use proxy if proxy config exists OR if no directUrl
   */
  private shouldUseProxy(spec: QuickwitDatasourceSpec): boolean {
    return !!spec.proxy || !spec.directUrl;
  }

  /**
   * Build Perses proxy URL based on datasource scope
   * PATTERN:
   * - Project: /proxy/projects/{project}/datasources/{name}
   * - Global:  /proxy/globaldatasources/{name}
   */
  private buildProxyUrl(context: DatasourceContext): string {
    const { kind, metadata } = context.datasourceRef;

    if (kind === 'GlobalDatasource') {
      return `/proxy/globaldatasources/${metadata.name}`;
    } else {
      // kind === 'Datasource'
      if (!metadata.project) {
        throw new Error('Project name required for project-scoped datasource');
      }
      return `/proxy/projects/${metadata.project}/datasources/${metadata.name}`;
    }
  }

  /**
   * Make HTTP request to Quickwit
   * In proxy mode: baseUrl is Perses proxy path, Perses forwards to Quickwit
   * In direct mode: baseUrl is Quickwit URL, request goes directly
   */
  async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      // Construct full URL: baseUrl + endpoint
      const url = `${this.baseUrl}${endpoint}`;

      const response = await fetch(url, {
        ...options,
        headers: {
          ...this.headers,
          ...options.headers,
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Quickwit request failed: ${response.statusText} - ${error}`);
      }

      return response.json();
    } catch (error: any) {
      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Test connection to Quickwit
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.request('/health/readyz');
      return true;
    } catch (error) {
      console.error('Quickwit connection test failed:', error);
      return false;
    }
  }

  /**
   * Get list of available indices
   */
  async getIndices(): Promise<string[]> {
    try {
      const response = await this.request<{ indices: Array<{ index_id: string }> }>(
        '/api/v1/indexes'
      );
      return response.indices.map((idx) => idx.index_id);
    } catch (error) {
      console.error('Failed to fetch indices:', error);
      return [];
    }
  }

  /**
   * Execute a search query
   */
  async search<T = any>(index: string, query: any): Promise<T> {
    return this.request<T>(`/api/v1/_elastic/${index}/_search`, {
      method: 'POST',
      body: JSON.stringify(query),
    });
  }
}
