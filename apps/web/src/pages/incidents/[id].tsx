import { IncidentContract } from '@nexus/api-contracts';
import { GetServerSideProps } from 'next';
import Link from 'next/link';
import React from 'react';
import { EmptyState, Panel, RenderingBadge, StatusBadge } from '../../components/ui/Cards';
import { serverFetch } from '../../lib/api';

interface Props {
  id: string;
  incident: IncidentContract | null;
  renderedAt: string;
  error: string | null;
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  ctx.res.setHeader('Cache-Control', 'private, no-store');
  const id = String(ctx.params?.id ?? 'INC-DEMO-001');
  const token = ctx.req.cookies?.nexus_access_token;
  const res = await serverFetch<IncidentContract>(`/incidents/${id}`, token);

  return {
    props: {
      id,
      incident: res.ok ? res.data : null,
      renderedAt: new Date().toISOString(),
      error: res.ok ? null : res.error,
    },
  };
};

export default function IncidentDetailSsrPage({ id, incident, renderedAt, error }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <RenderingBadge method="SSR" />
            <span className="text-xs text-nexus-muted">Student 1 — Incident Detail</span>
          </div>
          <h1 className="text-2xl font-bold text-nexus-text">Incident {id}</h1>
          <p className="text-xs text-nexus-muted">Server-side rendered on request at {renderedAt}</p>
        </div>
        <Link href="/incidents/live" className="text-xs text-nexus-primary hover:underline">
          ← Back to Live Incidents
        </Link>
      </div>

      <Panel title="Server-Side Fetched Record">
        {incident ? (
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-nexus-text">{incident.title}</p>
            <p className="text-nexus-muted">{incident.description}</p>
            <div className="flex gap-2 pt-2">
              <StatusBadge status={incident.severity} />
              <StatusBadge status={incident.status} />
            </div>
          </div>
        ) : (
          <EmptyState message={`SSR queried /incidents/${id}: ${error ?? 'Record not found or authentication required.'}`} />
        )}
      </Panel>
    </div>
  );
}
