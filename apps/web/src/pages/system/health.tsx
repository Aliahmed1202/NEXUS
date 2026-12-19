import { ServiceHealthStatus } from '@nexus/api-contracts';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { EmptyState, KpiCard, Panel, StatusBadge } from '../../components/ui/Cards';
import { apiFetch } from '../../lib/api';

interface SystemHealthResponse {
  gateway: ServiceHealthStatus;
  services: ServiceHealthStatus[];
  summary: { total: number; up: number; down: number };
}

export default function SystemHealthPage() {
  const { data, isError, refetch, isFetching } = useQuery({
    queryKey: ['system-health'],
    queryFn: () => apiFetch<SystemHealthResponse>('/system/health'),
    refetchInterval: 10000,
    retry: false,
  });

  const allServices = data ? [data.gateway, ...data.services] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-nexus-text">System Health &amp; Developer Center</h1>
          <p className="text-sm text-nexus-muted">
            Live health probes aggregated by API Gateway across all backend microservices
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-md border border-nexus-border bg-nexus-elevated px-3 py-1.5 text-xs text-nexus-text hover:border-nexus-primary"
        >
          {isFetching ? 'Probing...' : 'Refresh Health'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Total Probed" value={data?.summary.total ?? 14} accent="cyan" />
        <KpiCard label="Services UP" value={data?.summary.up ?? '—'} accent="green" />
        <KpiCard label="Services DOWN" value={data?.summary.down ?? '—'} accent="red" />
      </div>

      <Panel title="Service Registry & Health Matrix">
        {isError ? (
          <EmptyState message="API Gateway (http://localhost:4000) is not reachable right now. Start api-gateway and microservices to see live probes." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-nexus-border text-nexus-muted">
                <tr>
                  <th className="py-2 pr-4">Service</th>
                  <th className="py-2 pr-4">Owner</th>
                  <th className="py-2 pr-4">Port</th>
                  <th className="py-2 pr-4">Database</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nexus-border/50">
                {allServices.map((svc) => (
                  <tr key={svc.service} className="hover:bg-nexus-elevated/40">
                    <td className="py-2.5 pr-4 font-mono font-semibold text-nexus-text">{svc.service}</td>
                    <td className="py-2.5 pr-4 text-nexus-muted">{svc.owner}</td>
                    <td className="py-2.5 pr-4 font-mono text-nexus-primary">{svc.port}</td>
                    <td className="py-2.5 pr-4 font-mono text-nexus-muted">{svc.database ?? 'N/A'}</td>
                    <td className="py-2.5 pr-4">
                      <StatusBadge status={svc.status} />
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-nexus-muted">{svc.responseTimeMs} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
