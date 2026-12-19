import { DispatchRequestContract } from '@nexus/api-contracts';
import { GetServerSideProps } from 'next';
import Link from 'next/link';
import React from 'react';
import { EmptyState, Panel, RenderingBadge, StatusBadge } from '../../../components/ui/Cards';
import { serverFetch } from '../../../lib/api';

interface Props {
  id: string;
  dispatch: DispatchRequestContract | null;
  renderedAt: string;
  error: string | null;
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  ctx.res.setHeader('Cache-Control', 'private, no-store');
  const id = String(ctx.params?.id ?? 'DSP-DEMO-001');
  const res = await serverFetch<DispatchRequestContract>(`/dispatch/${id}`);
  return {
    props: {
      id,
      dispatch: res.ok ? res.data : null,
      renderedAt: new Date().toISOString(),
      error: res.ok ? null : res.error,
    },
  };
};

export default function DispatchDetailSsrPage({ id, dispatch, renderedAt, error }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <RenderingBadge method="SSR" />
            <span className="text-xs text-nexus-muted">Student 3 — Dispatch Detail</span>
          </div>
          <h1 className="text-2xl font-bold text-nexus-text">Dispatch {id}</h1>
          <p className="text-xs text-nexus-muted">Server-side rendered at {renderedAt}</p>
        </div>
        <Link href="/response/live-board" className="text-xs text-nexus-primary hover:underline">
          ← Back to Response Board
        </Link>
      </div>
      <Panel title="Dispatch Record">
        {dispatch ? (
          <div className="space-y-2 text-sm">
            <p>Incident: {dispatch.incidentId}</p>
            <p>Assigned Team: {dispatch.assignedTeamId ?? 'Unassigned'}</p>
            <StatusBadge status={dispatch.status} />
          </div>
        ) : (
          <EmptyState message={`SSR queried /dispatch/${id}: ${error ?? 'Not found or auth required.'}`} />
        )}
      </Panel>
    </div>
  );
}
