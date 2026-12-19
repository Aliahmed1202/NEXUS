import { IncidentContract } from '@nexus/api-contracts';
import { IncidentSeverity, IncidentType } from '@nexus/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { EmptyState, Panel, RenderingBadge, StatusBadge } from '../../components/ui/Cards';
import { apiFetch } from '../../lib/api';

export default function LiveIncidentsPage() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<IncidentType>(IncidentType.FIRE);
  const [severity, setSeverity] = useState<IncidentSeverity>(IncidentSeverity.HIGH);
  const [pollTarget, setPollTarget] = useState<string>('');
  const [pollStatus, setPollStatus] = useState<string>('Idle');

  const incidentsQuery = useQuery({
    queryKey: ['incidents-live'],
    queryFn: () => apiFetch<{ items: IncidentContract[]; total: number }>('/incidents?limit=25'),
    retry: false,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch('/incidents', {
        method: 'POST',
        body: JSON.stringify({ title, description, type, severity }),
      }),
    onSuccess: () => {
      setTitle('');
      setDescription('');
      void queryClient.invalidateQueries({ queryKey: ['incidents-live'] });
    },
  });

  // Student 1 Real-Time Feature: HTTP Long Polling on selected incident
  useEffect(() => {
    if (!pollTarget) return;
    let active = true;
    let version = 0;

    async function pollLoop() {
      while (active) {
        try {
          setPollStatus(`Long-polling ${pollTarget} (sinceVersion=${version})...`);
          const res = await apiFetch<{ updated: boolean; timedOut: boolean; incident: IncidentContract }>(
            `/incidents/${pollTarget}/updates?sinceVersion=${version}&timeoutMs=10000`,
          );
          if (!active) break;
          if (res.updated) {
            version = res.incident.version;
            setPollStatus(`Updated to v${version} (${res.incident.status})`);
            void queryClient.invalidateQueries({ queryKey: ['incidents-live'] });
          } else {
            setPollStatus(`Timeout reached; reconnecting (v${version})`);
          }
        } catch {
          if (!active) break;
          setPollStatus('Long-poll paused (sign in / backend offline)');
          await new Promise((r) => setTimeout(r, 4000));
        }
      }
    }

    void pollLoop();
    return () => {
      active = false;
    };
  }, [pollTarget, queryClient]);

  const items = incidentsQuery.data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <RenderingBadge method="CSR" />
            <span className="text-xs text-nexus-muted">Student 1 — Incident Intelligence</span>
          </div>
          <h1 className="text-2xl font-bold text-nexus-text">Live Incidents &amp; Long Polling</h1>
        </div>
        <div className="rounded border border-nexus-border bg-nexus-surface px-3 py-1.5 text-xs text-nexus-primary">
          Long Poll: {pollStatus}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Panel title="Report New Incident">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createMutation.mutate();
            }}
            className="space-y-3 text-xs"
          >
            <input
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Incident title"
              className="w-full rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
            />
            <textarea
              required
              minLength={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Operational description"
              rows={3}
              className="w-full rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as IncidentType)}
                className="rounded border border-nexus-border bg-nexus-bg px-2 py-2 text-nexus-text"
              >
                {Object.values(IncidentType).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as IncidentSeverity)}
                className="rounded border border-nexus-border bg-nexus-bg px-2 py-2 text-nexus-text"
              >
                {Object.values(IncidentSeverity).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            {createMutation.isError && (
              <p className="text-nexus-critical">{(createMutation.error as Error).message}</p>
            )}
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="w-full rounded bg-nexus-primary py-2 font-semibold text-nexus-bg"
            >
              {createMutation.isPending ? 'Creating...' : 'Create Incident'}
            </button>
          </form>
        </Panel>

        <div className="lg:col-span-2">
          <Panel title="Active Incidents">
            {incidentsQuery.isError ? (
              <EmptyState message="Sign in via /login and start incident-service (4101) to view and create incidents." />
            ) : items.length === 0 ? (
              <EmptyState message="No incidents recorded yet." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-nexus-border text-nexus-muted">
                    <tr>
                      <th className="py-2 pr-3">ID (SSR Detail)</th>
                      <th className="py-2 pr-3">Title</th>
                      <th className="py-2 pr-3">Severity</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2">Long Poll</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-nexus-border/50">
                    {items.map((inc) => (
                      <tr key={inc.incidentId}>
                        <td className="py-2 pr-3 font-mono text-nexus-primary">
                          <Link href={`/incidents/${inc.incidentId}`} className="hover:underline">
                            {inc.incidentId}
                          </Link>
                        </td>
                        <td className="py-2 pr-3 text-nexus-text">{inc.title}</td>
                        <td className="py-2 pr-3">
                          <StatusBadge status={inc.severity} />
                        </td>
                        <td className="py-2 pr-3">
                          <StatusBadge status={inc.status} />
                        </td>
                        <td className="py-2">
                          <button
                            type="button"
                            onClick={() => setPollTarget(inc.incidentId)}
                            className="rounded border border-nexus-border px-2 py-0.5 text-[11px] text-nexus-primary hover:border-nexus-primary"
                          >
                            Watch
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
