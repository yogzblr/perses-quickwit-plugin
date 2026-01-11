import React from 'react';
import { QueryEditorProps, useDatasource } from '@perses-dev/plugin-system';
import { QuickwitLogQuerySpec } from './types';
import { QuickwitClient } from '../../datasources/quickwit/client';

export function QuickwitLogQueryEditor(props: QueryEditorProps) {
  const { value, onChange, datasource } = props;
  const spec = (value || {
    datasource: { kind: 'QuickwitDatasource', name: '' },
    index: '',
    query: { match_all: {} },
    timeField: 'timestamp',
    size: 100,
  }) as QuickwitLogQuerySpec;

  const datasourceStore = useDatasource(spec.datasource);
  const client = datasourceStore?.client as QuickwitClient | undefined;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Index Pattern
        </label>
        <input
          type="text"
          value={spec.index || ''}
          onChange={(e) => onChange({ ...spec, index: e.target.value })}
          placeholder="logs-*"
          style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Query (Elasticsearch DSL)
        </label>
        <textarea
          value={JSON.stringify(spec.query || { match_all: {} }, null, 2)}
          onChange={(e) => {
            try {
              const query = JSON.parse(e.target.value);
              onChange({ ...spec, query });
            } catch (err) {
              // Invalid JSON, ignore
            }
          }}
          placeholder='{"match": {"message": "error"}}'
          rows={6}
          style={{
            width: '100%',
            padding: '8px',
            fontFamily: 'monospace',
            fontSize: '12px',
            boxSizing: 'border-box',
          }}
        />
        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
          Elasticsearch-compatible query DSL
        </div>
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Time Field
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
          Maximum Results
        </label>
        <input
          type="number"
          value={spec.size || 100}
          onChange={(e) => onChange({ ...spec, size: parseInt(e.target.value) })}
          min="1"
          max="10000"
          style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Sort
        </label>
        <textarea
          value={JSON.stringify(
            spec.sort || [{ timestamp: { order: 'desc' } }],
            null,
            2
          )}
          onChange={(e) => {
            try {
              const sort = JSON.parse(e.target.value);
              onChange({ ...spec, sort });
            } catch (err) {
              // Invalid JSON, ignore
            }
          }}
          placeholder='[{"timestamp": {"order": "desc"}}]'
          rows={3}
          style={{
            width: '100%',
            padding: '8px',
            fontFamily: 'monospace',
            fontSize: '12px',
            boxSizing: 'border-box',
          }}
        />
        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
          Array of sort specifications
        </div>
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Fields to Retrieve (Optional)
        </label>
        <input
          type="text"
          value={(spec.fields || []).join(', ')}
          onChange={(e) =>
            onChange({
              ...spec,
              fields: e.target.value
                ? e.target.value.split(',').map((f) => f.trim())
                : undefined,
            })
          }
          placeholder="message, level, timestamp"
          style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
        />
        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
          Comma-separated field names (leave empty for all fields)
        </div>
      </div>
    </div>
  );
}
