import React from 'react';
import { QueryEditorProps, useDatasource } from '@perses-dev/plugin-system';
import { QuickwitTimeSeriesQuerySpec, MetricSpec } from './types';
import { QuickwitClient } from '../../datasources/quickwit/client';

export function QuickwitTimeSeriesQueryEditor(props: QueryEditorProps) {
  const { value, onChange, datasource } = props;
  const spec = (value || {
    datasource: { kind: 'QuickwitDatasource', name: '' },
    index: '',
    timeField: 'timestamp',
    metric: { type: 'count', label: 'Count' },
    query: { match_all: {} },
    interval: 'auto',
  }) as QuickwitTimeSeriesQuerySpec;

  const datasourceStore = useDatasource(spec.datasource);
  const client = datasourceStore?.client as QuickwitClient | undefined;

  const handleMetricChange = (updates: Partial<MetricSpec>) => {
    onChange({
      ...spec,
      metric: {
        ...spec.metric,
        ...updates,
      },
    });
  };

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

      <div
        style={{
          border: '1px solid #ddd',
          padding: '12px',
          borderRadius: '4px',
          backgroundColor: '#f9f9f9',
        }}
      >
        <h4 style={{ marginTop: 0, marginBottom: '12px' }}>Metric</h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Aggregation Type
            </label>
            <select
              value={spec.metric.type}
              onChange={(e) =>
                handleMetricChange({
                  type: e.target.value as any,
                })
              }
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
            >
              <option value="count">Count</option>
              <option value="sum">Sum</option>
              <option value="avg">Average</option>
              <option value="min">Minimum</option>
              <option value="max">Maximum</option>
              <option value="cardinality">Cardinality</option>
            </select>
          </div>

          {spec.metric.type !== 'count' && (
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                Field
              </label>
              <input
                type="text"
                value={spec.metric.field || ''}
                onChange={(e) => handleMetricChange({ field: e.target.value })}
                placeholder="value"
                style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Label (Optional)
            </label>
            <input
              type="text"
              value={spec.metric.label || ''}
              onChange={(e) => handleMetricChange({ label: e.target.value })}
              placeholder="My Metric"
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
            />
          </div>
        </div>
      </div>

      <div
        style={{
          border: '1px solid #ddd',
          padding: '12px',
          borderRadius: '4px',
          backgroundColor: '#f9f9f9',
        }}
      >
        <h4 style={{ marginTop: 0, marginBottom: '12px' }}>Group By (Optional)</h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={!!spec.groupBy}
                onChange={(e) => {
                  if (e.target.checked) {
                    onChange({ ...spec, groupBy: { field: '', limit: 10 } });
                  } else {
                    const { groupBy, ...rest } = spec;
                    onChange(rest);
                  }
                }}
                style={{ marginRight: '8px' }}
              />
              <span style={{ fontWeight: 'bold' }}>Enable Grouping (Split Series)</span>
            </label>
          </div>

          {spec.groupBy && (
            <>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                  Group By Field
                </label>
                <input
                  type="text"
                  value={spec.groupBy.field || ''}
                  onChange={(e) =>
                    onChange({
                      ...spec,
                      groupBy: { ...spec.groupBy!, field: e.target.value },
                    })
                  }
                  placeholder="level"
                  style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                  Limit
                </label>
                <input
                  type="number"
                  value={spec.groupBy.limit || 10}
                  onChange={(e) =>
                    onChange({
                      ...spec,
                      groupBy: {
                        ...spec.groupBy!,
                        limit: parseInt(e.target.value),
                      },
                    })
                  }
                  min="1"
                  max="100"
                  style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
                />
              </div>
            </>
          )}
        </div>
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Interval
        </label>
        <input
          type="text"
          value={spec.interval || 'auto'}
          onChange={(e) => onChange({ ...spec, interval: e.target.value })}
          placeholder="auto"
          style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
        />
        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
          Time bucket interval (e.g., auto, 1m, 5m, 1h)
        </div>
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
          placeholder='{"match_all": {}}'
          rows={4}
          style={{
            width: '100%',
            padding: '8px',
            fontFamily: 'monospace',
            fontSize: '12px',
            boxSizing: 'border-box',
          }}
        />
        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
          Base query to filter data before aggregation
        </div>
      </div>
    </div>
  );
}
