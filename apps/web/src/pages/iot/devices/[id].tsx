import { DeviceContract } from '@nexus/api-contracts';
import { GetServerSideProps } from 'next';
import Link from 'next/link';
import React from 'react';
import { EmptyState, Panel, RenderingBadge, StatusBadge } from '../../../components/ui/Cards';
import { serverFetch } from '../../../lib/api';

interface Props {
  id: string;
  device: DeviceContract | null;
  renderedAt: string;
  error: string | null;
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  ctx.res.setHeader('Cache-Control', 'private, no-store');
  const id = String(ctx.params?.id ?? 'DEV-DEMO-001');
  const res = await serverFetch<DeviceContract>(`/devices/${id}`);
  return {
    props: {
      id,
      device: res.ok ? res.data : null,
      renderedAt: new Date().toISOString(),
      error: res.ok ? null : res.error,
    },
  };
};

export default function DeviceDetailSsrPage({ id, device, renderedAt, error }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <RenderingBadge method="SSR" />
            <span className="text-xs text-nexus-muted">Student 2 — Device Detail</span>
          </div>
          <h1 className="text-2xl font-bold text-nexus-text">Device {id}</h1>
          <p className="text-xs text-nexus-muted">Server-side rendered at {renderedAt}</p>
        </div>
        <Link href="/iot/live-monitor" className="text-xs text-nexus-primary hover:underline">
          ← Back to IoT Monitor
        </Link>
      </div>
      <Panel title="Device Record">
        {device ? (
          <div className="space-y-2 text-sm">
            <p className="font-semibold">{device.name}</p>
            <p className="text-nexus-muted">Type: {device.type} • Battery: {device.batteryLevel ?? 100}%</p>
            <StatusBadge status={device.status} />
          </div>
        ) : (
          <EmptyState message={`SSR queried /devices/${id}: ${error ?? 'Not found or auth required.'}`} />
        )}
      </Panel>
    </div>
  );
}
