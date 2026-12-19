import { DispatchRequestContract, ResponseTeamContract } from '@nexus/api-contracts';
import { IncidentSeverity } from '@nexus/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useState } from 'react';
import { EmptyState, Panel, RenderingBadge, StatusBadge } from '../../components/ui/Cards';
import { apiFetch } from '../../lib/api';

export default function LiveResponseBoardPage() {
  const queryClient = useQueryClient();
  const [incidentId, setIncidentId] = useState('');
  const [priority, setPriority] = useState<IncidentSeverity>(IncidentSeverity.HIGH);

  // Student 3 Real-Time Feature: HTTP Short Polling every 4 seconds while page is active
  const dispatchQuery = useQuery({
    queryKey: ['dispatch-short-poll'],
    queryFn: () => apiFetch<DispatchRequestContract[]>('/dispatch'),
    refetchInterval: 4000,
    retry: false,
  });

  const teamsQuery = useQuery({
    queryKey: ['teams-short-poll'],
    queryFn: () => apiFetch<ResponseTeamContract[]>('/teams'),
    refetchInterval: 4000,
    retry: false,
  });

  const createMutation = useMutation({
    mutationFn: () => apiFetch('/dispatch', { method: 'POST', body: JSON.stringify({ incidentId, priority }) }),
    onSuccess: () => {
      setIncidentId('');
      void queryClient.invalidateQueries({ queryKey: ['dispatch-short-poll'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <RenderingBadge method="CSR" />
            <span className="text-xs text-nexus-muted">Student 3 — Emergency Response</span>
          </div>
          <h1 className="text-2xl font-bold text-nexus-text">Emergency Response Board (4s Short Polling)</h1>
        </div>
        <div className="rounded border border-nexus-border bg-nexus-surface px-3 py-1.5 text-xs text-nexus-primary">
          Last Polled: {dispatchQuery.dataUpdatedAt ? new Date(dispatchQuery.dataUpdatedAt).toLocaleTimeString() : 'Waiting'}
        </div>
      </div>

      <Panel title="Request Emergency Dispatch">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="flex flex-wrap gap-3 text-xs"
        >
          <input
            type="text"
            required
            value={incidentId}
            onChange={(e) => setIncidentId(e.target.value)}
            placeholder="Incident ID (e.g. INC-...)"
            className="flex-1 rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as IncidentSeverity)}
            className="rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
          >
            {Object.values(IncidentSeverity).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button type="submit" className="rounded bg-nexus-primary px-4 py-2 font-semibold text-nexus-bg">
            Create Dispatch
          </button>
        </form>
      </Panel>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Active Dispatches">
          {dispatchQuery.isError ? (
            <EmptyState message="Sign in and start dispatch-service (4301) to view dispatches." />
          ) : (dispatchQuery.data?.length ?? 0) === 0 ? (
            <EmptyState message="No dispatch requests found." />
          ) : (
            <div className="space-y-2 text-xs">
              {dispatchQuery.data!.map((d) => (
                <div key={d.dispatchId} className="flex items-center justify-between rounded border border-nexus-border p-2.5">
                  <div>
                    <Link href={`/response/dispatch/${d.dispatchId}`} className="font-mono text-nexus-primary hover:underline">
                      {d.dispatchId}
                    </Link>
                    <p className="text-nexus-muted">Incident: {d.incidentId}</p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Response Teams">
          {teamsQuery.isError ? (
            <EmptyState message="Start team-service (4302) to view response teams." />
          ) : (teamsQuery.data?.length ?? 0) === 0 ? (
            <EmptyState message="No response teams registered." />
          ) : (
            <div className="space-y-2 text-xs">
              {teamsQuery.data!.map((t) => (
                <div key={t.teamId} className="flex items-center justify-between rounded border border-nexus-border p-2.5">
                  <div>
                    <p className="font-semibold text-nexus-text">{t.name}</p>
                    <p className="text-nexus-muted">{t.type}</p>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
