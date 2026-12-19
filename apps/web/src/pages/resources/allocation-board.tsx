import { AllocationContract, ResourceContract } from '@nexus/api-contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useState } from 'react';
import { EmptyState, Panel, RenderingBadge, StatusBadge } from '../../components/ui/Cards';
import { apiFetch } from '../../lib/api';

export default function AllocationBoardPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Power generators');
  const [qty, setQty] = useState(10);

  const resourcesQuery = useQuery({
    queryKey: ['resources-list'],
    queryFn: () => apiFetch<ResourceContract[]>('/resources'),
    retry: false,
  });

  const allocationsQuery = useQuery({
    queryKey: ['allocations-list'],
    queryFn: () => apiFetch<AllocationContract[]>('/allocations'),
    retry: false,
  });

  const deliveriesQuery = useQuery({
    queryKey: ['webhook-deliveries'],
    queryFn: () =>
      apiFetch<Array<{ deliveryId: string; eventType: string; targetUrl: string; statusCode: number; deliveredAt: string }>>(
        '/allocations/webhooks/deliveries',
      ),
    retry: false,
  });

  const createResource = useMutation({
    mutationFn: () =>
      apiFetch('/resources', {
        method: 'POST',
        body: JSON.stringify({ name, category, availableQuantity: Number(qty) }),
      }),
    onSuccess: () => {
      setName('');
      void queryClient.invalidateQueries({ queryKey: ['resources-list'] });
    },
  });

  const transitionAllocation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'approve' | 'deploy' | 'return' }) =>
      apiFetch(`/allocations/${id}/${action}`, { method: 'POST', body: '{}' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['allocations-list'] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-1 flex items-center gap-2">
          <RenderingBadge method="CSR" />
          <span className="text-xs text-nexus-muted">Student 5 — Resource Management</span>
        </div>
        <h1 className="text-2xl font-bold text-nexus-text">Resource &amp; Allocation Board</h1>
      </div>

      <Panel title="Register Emergency Resource">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createResource.mutate();
          }}
          className="flex flex-wrap gap-2 text-xs"
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Resource name"
            className="flex-1 rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
          />
          <input
            type="text"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
          />
          <input
            type="number"
            min={0}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
            className="w-24 rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
          />
          <button type="submit" className="rounded bg-nexus-primary px-4 py-2 font-semibold text-nexus-bg">
            Add Resource
          </button>
        </form>
      </Panel>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Inventory">
          {resourcesQuery.isError ? (
            <EmptyState message="Sign in and start resource-service (4501) to view inventory." />
          ) : (resourcesQuery.data?.length ?? 0) === 0 ? (
            <EmptyState message="No resources registered." />
          ) : (
            <div className="space-y-2 text-xs">
              {resourcesQuery.data!.map((r) => (
                <div key={r.resourceId} className="flex items-center justify-between rounded border border-nexus-border p-2.5">
                  <div>
                    <Link href={`/resources/${r.resourceId}`} className="font-mono text-nexus-primary hover:underline">
                      {r.resourceId}
                    </Link>
                    <p className="text-nexus-text">{r.name}</p>
                  </div>
                  <span className="font-mono text-nexus-text">Avail: {r.availableQuantity}</span>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Allocations &amp; Signed Webhook Triggers">
          {allocationsQuery.isError ? (
            <EmptyState message="Start allocation-service (4502) to manage allocations." />
          ) : (allocationsQuery.data?.length ?? 0) === 0 ? (
            <EmptyState message="No allocations created yet." />
          ) : (
            <div className="space-y-2 text-xs">
              {allocationsQuery.data!.map((a) => (
                <div key={a.allocationId} className="flex items-center justify-between rounded border border-nexus-border p-2.5">
                  <div>
                    <p className="font-mono text-nexus-primary">{a.allocationId}</p>
                    <p className="text-nexus-muted">
                      Dispatch: {a.dispatchId} • Qty: {a.quantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={a.status} />
                    {a.status === 'RESERVED' && (
                      <button
                        type="button"
                        onClick={() => transitionAllocation.mutate({ id: a.allocationId, action: 'approve' })}
                        className="rounded bg-nexus-primary px-2 py-1 text-[11px] font-semibold text-nexus-bg"
                      >
                        Approve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Webhook Inspector (HMAC-SHA256 Deliveries)">
        {deliveriesQuery.isError ? (
          <EmptyState message="Start allocation-service (4502) to inspect signed webhook delivery logs." />
        ) : (deliveriesQuery.data?.length ?? 0) === 0 ? (
          <EmptyState message="No webhook deliveries recorded yet. Approve an allocation to trigger a signed webhook." />
        ) : (
          <div className="space-y-2 text-xs">
            {deliveriesQuery.data!.map((d) => (
              <div key={d.deliveryId} className="flex items-center justify-between rounded border border-nexus-border p-2.5">
                <div>
                  <p className="font-mono text-nexus-primary">{d.deliveryId} • {d.eventType}</p>
                  <p className="text-nexus-muted">{d.targetUrl}</p>
                </div>
                <StatusBadge status={`HTTP ${d.statusCode}`} />
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
