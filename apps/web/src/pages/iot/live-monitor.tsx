import { DeviceContract } from '@nexus/api-contracts';
import { DeviceType } from '@nexus/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { EmptyState, Panel, RenderingBadge, StatusBadge } from '../../components/ui/Cards';
import { apiFetch } from '../../lib/api';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'http://localhost:4202';

export default function IotLiveMonitorPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [type, setType] = useState<DeviceType>(DeviceType.SMOKE);
  const [readingDeviceId, setReadingDeviceId] = useState('');
  const [metric, setMetric] = useState('smoke');
  const [value, setValue] = useState(120);
  const [wsConnected, setWsConnected] = useState(false);
  const [liveReadings, setLiveReadings] = useState<Array<{ deviceId: string; metric: string; value: number; unit: string }>>([]);

  useEffect(() => {
    const socket = io(`${WS_URL}/telemetry`, { transports: ['websocket', 'polling'] });
    socket.on('connect', () => setWsConnected(true));
    socket.on('disconnect', () => setWsConnected(false));
    socket.on('telemetry:live', (reading: { deviceId: string; metric: string; value: number; unit: string }) => {
      setLiveReadings((prev) => [reading, ...prev].slice(0, 8));
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  const devicesQuery = useQuery({
    queryKey: ['iot-devices'],
    queryFn: () => apiFetch<DeviceContract[]>('/devices'),
    retry: false,
  });

  const anomaliesQuery = useQuery({
    queryKey: ['iot-anomalies'],
    queryFn: () =>
      apiFetch<Array<{ deviceId: string; metric: string; observedValue: number; anomalyScore: number }>>(
        '/telemetry/anomalies',
      ),
    retry: false,
  });

  const registerMutation = useMutation({
    mutationFn: () => apiFetch('/devices', { method: 'POST', body: JSON.stringify({ name, type }) }),
    onSuccess: () => {
      setName('');
      void queryClient.invalidateQueries({ queryKey: ['iot-devices'] });
    },
  });

  const ingestMutation = useMutation({
    mutationFn: () =>
      apiFetch('/telemetry/readings', {
        method: 'POST',
        body: JSON.stringify({ deviceId: readingDeviceId, metric, value: Number(value), unit: 'ppm' }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['iot-anomalies'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <RenderingBadge method="CSR" />
            <span className="text-xs text-nexus-muted">Student 2 — Smart IoT</span>
          </div>
          <h1 className="text-2xl font-bold text-nexus-text">IoT Device &amp; Telemetry Monitor</h1>
        </div>
        <div className="rounded border border-nexus-border bg-nexus-surface px-3 py-1.5 text-xs">
          WebSocket: <StatusBadge status={wsConnected ? 'ONLINE' : 'OFFLINE'} />
          {liveReadings.length > 0 && (
            <span className="ml-2 font-mono text-nexus-primary">
              Latest: {liveReadings[0].deviceId} {liveReadings[0].metric}={liveReadings[0].value}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Register Simulated Device">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              registerMutation.mutate();
            }}
            className="flex flex-wrap gap-2 text-xs"
          >
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Device name"
              className="flex-1 rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as DeviceType)}
              className="rounded border border-nexus-border bg-nexus-bg px-2 py-2 text-nexus-text"
            >
              {Object.values(DeviceType).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button type="submit" className="rounded bg-nexus-primary px-4 py-2 font-semibold text-nexus-bg">
              Register
            </button>
          </form>
        </Panel>

        <Panel title="Ingest Telemetry Reading">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ingestMutation.mutate();
            }}
            className="flex flex-wrap gap-2 text-xs"
          >
            <input
              type="text"
              required
              value={readingDeviceId}
              onChange={(e) => setReadingDeviceId(e.target.value)}
              placeholder="DEV-..."
              className="w-32 rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
            />
            <input
              type="text"
              required
              value={metric}
              onChange={(e) => setMetric(e.target.value)}
              placeholder="metric"
              className="w-28 rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
            />
            <input
              type="number"
              required
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              className="w-24 rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
            />
            <button type="submit" className="rounded bg-nexus-secondary px-4 py-2 font-semibold text-white">
              Send
            </button>
          </form>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Registered Devices">
          {devicesQuery.isError ? (
            <EmptyState message="Sign in and start device-service (4201) to view registered devices." />
          ) : (devicesQuery.data?.length ?? 0) === 0 ? (
            <EmptyState message="No devices registered yet." />
          ) : (
            <div className="space-y-2 text-xs">
              {devicesQuery.data!.map((d) => (
                <div key={d.deviceId} className="flex items-center justify-between rounded border border-nexus-border p-2.5">
                  <div>
                    <Link href={`/iot/devices/${d.deviceId}`} className="font-mono text-nexus-primary hover:underline">
                      {d.deviceId}
                    </Link>
                    <p className="text-nexus-text">{d.name}</p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Detected Telemetry Anomalies">
          {anomaliesQuery.isError ? (
            <EmptyState message="Start telemetry-service (4202) to inspect anomaly events." />
          ) : (anomaliesQuery.data?.length ?? 0) === 0 ? (
            <EmptyState message="No anomalies detected." />
          ) : (
            <div className="space-y-2 text-xs">
              {anomaliesQuery.data!.slice(0, 10).map((a, idx) => (
                <div key={idx} className="flex items-center justify-between rounded border border-nexus-critical/30 bg-nexus-critical/5 p-2.5">
                  <span>
                    <strong className="font-mono text-nexus-text">{a.deviceId}</strong> — {a.metric}: {a.observedValue}
                  </span>
                  <StatusBadge status={`Score ${a.anomalyScore}`} />
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
