import { LocationContract } from '@nexus/api-contracts';
import { GetServerSideProps } from 'next';
import Link from 'next/link';
import React from 'react';
import { EmptyState, Panel, RenderingBadge } from '../../../components/ui/Cards';
import { serverFetch } from '../../../lib/api';

interface Props {
  id: string;
  location: LocationContract | null;
  renderedAt: string;
  error: string | null;
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  ctx.res.setHeader('Cache-Control', 'private, no-store');
  const id = String(ctx.params?.id ?? 'LOC-DEMO-001');
  const res = await serverFetch<LocationContract>(`/locations/${id}`);
  return {
    props: {
      id,
      location: res.ok ? res.data : null,
      renderedAt: new Date().toISOString(),
      error: res.ok ? null : res.error,
    },
  };
};

export default function LocationDetailSsrPage({ id, location, renderedAt, error }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <RenderingBadge method="SSR" />
            <span className="text-xs text-nexus-muted">Student 4 — Location Detail</span>
          </div>
          <h1 className="text-2xl font-bold text-nexus-text">Location {id}</h1>
          <p className="text-xs text-nexus-muted">Server-side rendered at {renderedAt}</p>
        </div>
        <Link href="/geo/live-map" className="text-xs text-nexus-primary hover:underline">
          ← Back to Geo Map
        </Link>
      </div>
      <Panel title="GeoJSON Location Record">
        {location ? (
          <div className="space-y-2 text-sm">
            <p className="font-semibold">{location.name}</p>
            <p className="text-nexus-muted">Zone: {location.zoneId}</p>
            <p className="font-mono text-nexus-primary">
              Coordinates: [{location.coordinates.coordinates.join(', ')}]
            </p>
          </div>
        ) : (
          <EmptyState message={`SSR queried /locations/${id}: ${error ?? 'Not found or auth required.'}`} />
        )}
      </Panel>
    </div>
  );
}
