# Quickwit Datasource Plugin for Perses

A comprehensive Perses plugin that adds Quickwit support with **TWO ACCESS MODES**: Proxy Mode (production-ready, secure) and Direct Mode (development). This plugin enables querying logs and creating time-series visualizations from Quickwit indices.

## Features

- **Dual Access Modes**
  - **Proxy Mode** (Recommended): Requests proxied through Perses server - backend auth, no CORS, more secure
  - **Direct Mode**: Browser connects directly to Quickwit - lower latency, simpler debugging
- **Log Queries**: Search and display logs using Elasticsearch-compatible query DSL
- **Time Series Queries**: Create time-series visualizations with aggregations and grouping
- **Full ES API Compatibility**: Leverages Quickwit's Elasticsearch-compatible API
- **Docker Ready**: Complete Docker Compose setup with secure proxy configuration

## Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- Perses v0.51+
- Quickwit (any version with ES-compatible API)

## Quick Start

### 1. Build the Plugin

```bash
# Clone or download this repository
cd perses-quickwit-plugin

# Run automated build script
./build.sh
```

This script will:
- Install npm dependencies
- Run TypeScript type checks
- Build the plugin
- Create a custom Perses Docker image with the plugin

### 2. Create Perses Configuration

Create `perses-config.yaml`:

```yaml
database:
  file:
    folder: /var/lib/perses
    extension: yaml

security:
  enable_auth: false
  encryption_key: "changeme-32-character-key-here"

# Plugin configuration
plugins:
  enabled: true
  path: /etc/perses/plugins
```

### 3. Start the Stack

```bash
docker-compose up -d
```

This starts:
- **Perses** (port 8080) - with Quickwit plugin loaded
- **Quickwit** (internal only) - not exposed to host (proxy mode security)
- **Log Generator** (optional) - generates sample logs for testing

### 4. Access Perses

Open http://localhost:8080 in your browser.

## Configuration

### Creating a Quickwit Datasource

#### Option 1: Proxy Mode (Recommended for Production)

1. Go to **Configuration** > **Datasources**
2. Click **Add Datasource**
3. Select **QuickwitDatasource**
4. Choose **Server (Proxy)** mode
5. Configure:
   - **Quickwit URL (Server-Side)**: `http://quickwit:7280`
   - **Default Index**: `logs-*`
   - **Default Time Field**: `timestamp`
   - **Timeout**: `30` seconds
6. Click **Test Connection** to verify
7. **Save**

**Benefits:**
- ✅ Quickwit doesn't need to be publicly accessible
- ✅ No CORS configuration needed
- ✅ Backend authentication (API keys hidden from browser)
- ✅ Centralized access control
- ✅ Better security

#### Option 2: Direct Mode (For Development)

1. Modify `docker-compose.yml` to expose Quickwit:
   ```yaml
   quickwit:
     ports:
       - "7280:7280"  # Expose to host
     environment:
       - QW_ENABLE_CORS=true  # Enable CORS
   ```

2. In Perses datasource configuration:
   - Choose **Browser (Direct)** mode
   - **Quickwit URL**: `http://localhost:7280`

**When to use:**
- Development/testing
- Lower latency requirements
- Quickwit already exposed and CORS configured

### Example Datasource Configuration (YAML)

**Proxy Mode (Project-Scoped):**

```yaml
kind: Datasource
metadata:
  name: quickwit-prod
  project: monitoring
spec:
  display:
    name: Quickwit Production
  default: true
  plugin:
    kind: QuickwitDatasource
    spec:
      proxy:
        kind: HTTPProxy
        spec:
          url: http://quickwit:7280
          headers:
            X-API-Key: "${SECRET_QUICKWIT_KEY}"
      defaultIndex: logs-prod-*
      timeField: timestamp
      timeout: 30
```

**Proxy Mode (Global):**

```yaml
kind: GlobalDatasource
metadata:
  name: quickwit-shared
spec:
  display:
    name: Quickwit (All Projects)
  plugin:
    kind: QuickwitDatasource
    spec:
      proxy:
        kind: HTTPProxy
        spec:
          url: http://quickwit-service:7280
      defaultIndex: logs-*
      timeField: timestamp
```

**Direct Mode:**

```yaml
kind: Datasource
metadata:
  name: quickwit-local
  project: dev
spec:
  display:
    name: Quickwit Local
  plugin:
    kind: QuickwitDatasource
    spec:
      directUrl: http://localhost:7280
      defaultIndex: logs-dev-*
      timeField: timestamp
```

## Usage

### Creating a Log Query Panel

1. Create a new dashboard
2. Add a **LogsTable** panel
3. Configure query:
   - **Query Type**: `QuickwitLogQuery`
   - **Datasource**: Select your Quickwit datasource
   - **Index Pattern**: `logs-*`
   - **Query (ES DSL)**:
     ```json
     {
       "match": {
         "level": "ERROR"
       }
     }
     ```
   - **Size**: `100`
   - **Sort**: `[{"timestamp": {"order": "desc"}}]`

### Creating a Time Series Panel

1. Create a new dashboard
2. Add a **TimeSeriesChart** panel
3. Configure query:
   - **Query Type**: `QuickwitTimeSeriesQuery`
   - **Datasource**: Select your Quickwit datasource
   - **Index Pattern**: `logs-*`
   - **Metric**: `count` (or `sum`, `avg`, `min`, `max`, `cardinality`)
   - **Time Field**: `timestamp`
   - **Interval**: `auto` (or `1m`, `5m`, `1h`)

#### Advanced: Split Series by Field

Enable **Group By** to create multiple series:
- **Group By Field**: `level` (splits by log level)
- **Limit**: `10` (max number of series)

Example result: Separate lines for ERROR, WARN, INFO, DEBUG logs.

## Architecture

### Proxy Mode Data Flow

```
Browser → Perses UI → Perses Server → Quickwit API
                      (/proxy/...)     (internal)
```

**Proxy URL Pattern:**
- Project datasource: `/proxy/projects/{project}/datasources/{name}/api/v1/...`
- Global datasource: `/proxy/globaldatasources/{name}/api/v1/...`

### Direct Mode Data Flow

```
Browser → Quickwit API (Direct HTTP)
          (requires CORS)
```

## Development

### Build Plugin Manually

```bash
# Install dependencies
npm install

# Type check
npm run type-check

# Build
npm run build

# Output in dist/
```

### Project Structure

```
perses-quickwit-plugin/
├── src/
│   ├── datasources/
│   │   └── quickwit/
│   │       ├── types.ts              # Datasource types with context
│   │       ├── client.ts             # HTTP client with proxy detection
│   │       ├── QuickwitDatasource.tsx # Config UI with mode selector
│   │       └── index.ts              # Plugin registration
│   ├── queries/
│   │   ├── quickwit-log-query/
│   │   │   ├── types.ts              # Log query types
│   │   │   ├── QuickwitLogQuery.tsx  # Query editor UI
│   │   │   └── index.ts              # Plugin registration
│   │   └── quickwit-timeseries-query/
│   │       ├── types.ts              # Timeseries types
│   │       ├── transform.ts          # Data transformation
│   │       ├── QuickwitTimeSeriesQuery.tsx # Query editor UI
│   │       └── index.ts              # Plugin registration
│   └── index.ts                      # Main plugin export
├── schemas/                          # CUE validation schemas
├── package.json
├── tsconfig.json
├── rsbuild.config.ts
├── Dockerfile.custom-perses
├── docker-compose.yml
└── build.sh
```

## Troubleshooting

### Issue: "Context required for proxy mode"

**Cause:** Client created without context when proxy mode is used.

**Solution:** Verify datasource plugin passes context:
```typescript
createClient: (spec, context) => new QuickwitClient(spec, context)
```

### Issue: 404 Not Found on proxy requests

**Cause:** Incorrect proxy URL pattern.

**Solution:** Verify URL pattern in browser network tab:
- Project: `/proxy/projects/{project}/datasources/{name}/api/...`
- Global: `/proxy/globaldatasources/{name}/api/...`

### Issue: Connection timeout in proxy mode

**Cause:** Perses server cannot reach Quickwit.

**Solution:**
```bash
# Test from Perses container
docker exec perses curl http://quickwit:7280/health/readyz

# Check both services are on same network
docker network inspect quickwit-perses-network
```

### Issue: CORS errors in direct mode

**Cause:** Quickwit not configured for CORS.

**Solution:** Enable CORS in Quickwit:
```yaml
quickwit:
  environment:
    - QW_ENABLE_CORS=true
```

### Issue: Empty results

**Cause:** Index doesn't exist or time range filter too restrictive.

**Solution:**
1. Verify index exists:
   ```bash
   curl http://localhost:8080/proxy/projects/monitoring/datasources/quickwit-prod/api/v1/indexes
   ```

2. Check time range in Perses UI (top right)

3. Test query directly:
   ```bash
   curl -X POST http://localhost:8080/proxy/projects/monitoring/datasources/quickwit-prod/api/v1/_elastic/logs-*/_search \
     -H 'Content-Type: application/json' \
     -d '{"query": {"match_all": {}}, "size": 10}'
   ```

## Testing Proxy Mode Security

Verify Quickwit is not exposed to host:

```bash
# This should fail (Quickwit not exposed)
curl http://localhost:7280/health/readyz
# Expected: Connection refused

# This should succeed (via Perses proxy)
curl http://localhost:8080/proxy/projects/monitoring/datasources/quickwit-prod/health/readyz
# Expected: {"status":"ok"}
```

## Advanced Configuration

### Custom Headers (Authentication)

Add authentication headers in proxy mode:

```yaml
spec:
  proxy:
    kind: HTTPProxy
    spec:
      url: http://quickwit:7280
      headers:
        Authorization: "Bearer ${SECRET_TOKEN}"
        X-API-Key: "${SECRET_API_KEY}"
```

### TLS Configuration

```yaml
spec:
  proxy:
    kind: HTTPProxy
    spec:
      url: https://quickwit-secure:7281
  tls:
    insecureSkipVerify: false
    caCertificate: |
      -----BEGIN CERTIFICATE-----
      ...
      -----END CERTIFICATE-----
```

### Using Secrets

Reference Perses secrets for sensitive values:

```yaml
spec:
  proxy:
    kind: HTTPProxy
    spec:
      url: http://quickwit:7280
      secret: quickwit-credentials  # Reference to Perses secret
```

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm run type-check`
5. Build: `npm run build`
6. Submit a pull request

## License

Apache-2.0

## Support

For issues and questions:
- GitHub Issues: [Create an issue](https://github.com/your-org/perses-quickwit-plugin/issues)
- Perses Documentation: https://perses.dev
- Quickwit Documentation: https://quickwit.io/docs

## Roadmap

- [ ] Advanced query builder UI
- [ ] Index pattern autocomplete
- [ ] Field mapping inspection
- [ ] Query templates
- [ ] Performance metrics
- [ ] Alert integration
- [ ] Multi-cluster support
