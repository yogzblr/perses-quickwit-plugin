import React, { useState } from 'react';
import { DatasourceEditorProps } from '@perses-dev/plugin-system';
import { QuickwitDatasourceSpec } from './types';
import { QuickwitClient } from './client';

type AccessMode = 'direct' | 'proxy';

export function QuickwitDatasourceEditor(props: DatasourceEditorProps) {
  const { value, onChange, context } = props;
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
  const [testMessage, setTestMessage] = useState<string>('');

  const spec = (value || {}) as QuickwitDatasourceSpec;

  // Determine current access mode
  const currentMode: AccessMode = spec.directUrl ? 'direct' : 'proxy';

  const handleModeChange = (mode: AccessMode) => {
    if (mode === 'direct') {
      // Switch to direct mode: remove proxy, add directUrl
      const { proxy, ...rest } = spec;
      onChange({ ...rest, directUrl: '' });
    } else {
      // Switch to proxy mode: remove directUrl, add proxy
      const { directUrl, ...rest } = spec;
      onChange({
        ...rest,
        proxy: {
          kind: 'HTTPProxy',
          spec: { url: '' },
        },
      });
    }
  };

  const handleTestConnection = async () => {
    setTestResult(null);
    setTestMessage('');

    try {
      const client = new QuickwitClient(spec, context);
      const success = await client.testConnection();

      if (success) {
        setTestResult('success');
        setTestMessage('Successfully connected to Quickwit');
      } else {
        setTestResult('error');
        setTestMessage('Failed to connect to Quickwit');
      }
    } catch (error: any) {
      setTestResult('error');
      setTestMessage(`Connection error: ${error.message}`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Access Mode Selector */}
      <div>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Access Mode
        </label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            <input
              type="radio"
              value="proxy"
              checked={currentMode === 'proxy'}
              onChange={(e) => handleModeChange(e.target.value as AccessMode)}
              style={{ marginRight: '8px' }}
            />
            <div>
              <div style={{ fontWeight: 'bold' }}>Server (Proxy)</div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                ✅ Recommended for production. Requests proxied through Perses server.
                No CORS issues, backend authentication, more secure.
              </div>
            </div>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            <input
              type="radio"
              value="direct"
              checked={currentMode === 'direct'}
              onChange={(e) => handleModeChange(e.target.value as AccessMode)}
              style={{ marginRight: '8px' }}
            />
            <div>
              <div style={{ fontWeight: 'bold' }}>Browser (Direct)</div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                ⚙️ For development. Browser connects directly to Quickwit.
                Requires CORS enabled and Quickwit accessible from browser.
              </div>
            </div>
          </label>
        </div>
      </div>

      <hr />

      {/* Mode-Specific Configuration */}
      {currentMode === 'direct' ? (
        <>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Quickwit URL
            </label>
            <input
              type="text"
              value={spec.directUrl || ''}
              onChange={(e) => onChange({ ...spec, directUrl: e.target.value })}
              placeholder="http://localhost:7280"
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
            />
            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
              URL must be accessible from your browser
            </div>
          </div>

          <div
            style={{
              padding: '12px',
              backgroundColor: '#fff3cd',
              border: '1px solid #ffc107',
              borderRadius: '4px',
            }}
          >
            <strong>CORS Required:</strong> Ensure Quickwit is configured with{' '}
            <code>QW_ENABLE_CORS=true</code> for direct browser access.
          </div>
        </>
      ) : (
        <>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Quickwit URL (Server-Side)
            </label>
            <input
              type="text"
              value={spec.proxy?.spec?.url || ''}
              onChange={(e) =>
                onChange({
                  ...spec,
                  proxy: {
                    kind: 'HTTPProxy',
                    spec: {
                      ...spec.proxy?.spec,
                      url: e.target.value,
                    },
                  },
                })
              }
              placeholder="http://quickwit:7280"
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
            />
            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
              URL must be accessible from Perses server (can be internal)
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Custom Headers (Optional)
            </label>
            <textarea
              value={JSON.stringify(spec.proxy?.spec?.headers || {}, null, 2)}
              onChange={(e) => {
                try {
                  const headers = JSON.parse(e.target.value);
                  onChange({
                    ...spec,
                    proxy: {
                      kind: 'HTTPProxy',
                      spec: {
                        ...spec.proxy?.spec,
                        headers,
                      },
                    },
                  });
                } catch (err) {
                  // Invalid JSON, ignore
                }
              }}
              placeholder='{"Authorization": "Bearer token"}'
              rows={3}
              style={{ width: '100%', padding: '8px', fontFamily: 'monospace', boxSizing: 'border-box' }}
            />
            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
              JSON object with custom HTTP headers for authentication
            </div>
          </div>

          <div
            style={{
              padding: '12px',
              backgroundColor: '#d1ecf1',
              border: '1px solid #0c5460',
              borderRadius: '4px',
            }}
          >
            <strong>Proxy Mode:</strong> Quickwit doesn't need to be publicly accessible.
            All requests are proxied through the Perses server.
          </div>
        </>
      )}

      <hr />

      {/* Common Configuration */}
      <div>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Default Index Pattern
        </label>
        <input
          type="text"
          value={spec.defaultIndex || ''}
          onChange={(e) => onChange({ ...spec, defaultIndex: e.target.value })}
          placeholder="logs-*"
          style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Default Time Field
        </label>
        <input
          type="text"
          value={spec.timeField || 'timestamp'}
          onChange={(e) => onChange({ ...spec, timeField: e.target.value })}
          placeholder="timestamp"
          style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Timeout (seconds)
        </label>
        <input
          type="number"
          value={spec.timeout || 30}
          onChange={(e) => onChange({ ...spec, timeout: parseInt(e.target.value) })}
          style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
        />
      </div>

      <button
        onClick={handleTestConnection}
        style={{
          padding: '10px 20px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        Test Connection
      </button>

      {testResult && (
        <div
          style={{
            padding: '12px',
            backgroundColor: testResult === 'success' ? '#d4edda' : '#f8d7da',
            border: `1px solid ${testResult === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
            borderRadius: '4px',
            color: testResult === 'success' ? '#155724' : '#721c24',
          }}
        >
          {testMessage}
        </div>
      )}
    </div>
  );
}
