import { ResourceContract } from '@nexus/api-contracts';
import { GetServerSideProps } from 'next';
import Link from 'next/link';
import React from 'react';
import { EmptyState, Panel, RenderingBadge } from '../../components/ui/Cards';
import { serverFetch } from '../../lib/api';

interface Props {
  id: string;
  resource: ResourceContract | null;
  renderedAt: string;
  error: string | null;
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  ctx.res.setHeader('Cache-Control', 'private, no-store');
  const id = String(ctx.params?.id ?? 'RES-DEMO-001');
  const res = await serverFetch<ResourceContract>(`/resources/${id}`);
  return {
    props: {
      id,
      resource: res.ok ? res.data : null,
      renderedAt: new Date().toISOString(),
      error: res.ok ? null : res.error,
    },
  };
};

export default function ResourceDetailSsrPage({ id, resource, renderedAt, error }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <RenderingBadge method="SSR" />
            <span className="text-xs text-nexus-muted">Student 5 — Resource Detail</span>
          </div>
          <h1 className="text-2xl font-bold text-nexus-text">Resource {id}</h1>
          <p className="text-xs text-nexus-muted">Server-side rendered at {renderedAt}</p>
        </div>
        <Link href="/resources/allocation-board" className="text-xs text-nexus-primary hover:underline">
          ← Back to Allocation Board
        </Link>
      </div>
      <Panel title="Resource Inventory Record">
        {resource ? (
          <div className="space-y-2 text-sm">
            <p className="font-semibold">{resource.name}</p>
            <p className="text-nexus-muted">Category: {resource.category}</p>
            <p className="font-mono text-nexus-primary">Available: {resource.availableQuantity}</p>
          </div>
        ) : (
          <EmptyState message={`SSR queried /resources/${id}: ${error ?? 'Not found or auth required.'}`} />
        )}
      </Panel>
    </div>
  );
}
