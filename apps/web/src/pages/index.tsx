import { IncidentContract } from '@nexus/api-contracts';
import { UserRole } from '@nexus/shared-types';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useState } from 'react';
import { EmptyState, KpiCard, Panel, StatusBadge } from '../components/ui/Cards';
import { apiFetch } from '../lib/api';
import { useAuthStore } from '../store/auth.store';

const ROLE_EXPERIENCE: Record<
  UserRole,
  {
    title: string;
    subtitle: string;
    primaryCta: { href: string; label: string };
    allowedWorkspaces: string[];
  }
> = {
  [UserRole.SUPER_ADMIN]: {
    title: 'NEXUS Command Center',
    subtitle: 'Full-access platform governance across all 12 domain microservices',
    primaryCta: { href: '/simulator', label: 'Launch Scenario Simulator' },
    allowedWorkspaces: [
      '/incidents/live',
      '/iot/live-monitor',
      '/response/live-board',
      '/geo/live-map',
      '/resources/allocation-board',
      '/intelligence/live-notifications',
    ],
  },
  [UserRole.COMMAND_CENTER_OPERATOR]: {
    title: 'Operations Command Deck',
    subtitle: 'Real-time IoT telemetry, incident triage, and crisis simulation controls',
    primaryCta: { href: '/iot/live-monitor', label: 'Open Smart IoT Monitor' },
    allowedWorkspaces: [
      '/incidents/live',
      '/iot/live-monitor',
      '/response/live-board',
      '/geo/live-map',
      '/resources/allocation-board',
      '/intelligence/live-notifications',
    ],
  },
  [UserRole.RESPONSE_TEAM_LEADER]: {
    title: 'Emergency Dispatch Desk',
    subtitle: 'Coordinate response units, active dispatches, and field routing',
    primaryCta: { href: '/response/live-board', label: 'Open Dispatch Board' },
    allowedWorkspaces: [
      '/response/live-board',
      '/incidents/live',
      '/geo/live-map',
      '/intelligence/live-notifications',
    ],
  },
  [UserRole.INCIDENT_ANALYST]: {
    title: 'Incident & Geo Intelligence',
    subtitle: 'Risk scoring, severity analytics, and geospatial incident mapping',
    primaryCta: { href: '/incidents/live', label: 'Open Incident Intelligence' },
    allowedWorkspaces: [
      '/incidents/live',
      '/geo/live-map',
      '/intelligence/live-notifications',
    ],
  },
  [UserRole.RESOURCE_MANAGER]: {
    title: 'Resource & Logistics Hub',
    subtitle: 'Inventory stock levels, emergency allocations, and webhook deliveries',
    primaryCta: { href: '/resources/allocation-board', label: 'Open Allocation Board' },
    allowedWorkspaces: [
      '/resources/allocation-board',
      '/response/live-board',
      '/intelligence/live-notifications',
    ],
  },
  [UserRole.OBSERVER]: {
    title: 'City Status Overview (Read-Only)',
    subtitle: 'Public telemetry monitoring, 3D Digital Twin, and academic review',
    primaryCta: { href: '/digital-twin', label: 'View 3D Digital Twin' },
    allowedWorkspaces: ['/digital-twin', '/system/rendering-lab', '/system/academic-review'],
  },
};

const WORKSPACE_CARDS = [
  {
    href: '/incidents/live',
    title: 'Student 1 (Ali Ahmed) — Incident Intelligence',
    sub: 'Long Polling & Risk Scoring',
  },
  {
    href: '/iot/live-monitor',
    title: 'Student 2 (Habiba Ayman) — Smart IoT',
    sub: 'Devices & Telemetry Anomalies',
  },
  {
    href: '/response/live-board',
    title: 'Student 3 (Rawan Hassan) — Emergency Response',
    sub: '4s Short Polling Dispatch Board',
  },
  {
    href: '/geo/live-map',
    title: 'Student 4 (Rawan Mohamed) — Geographic Intelligence',
    sub: 'GeoJSON & Route Calculator',
  },
  {
    href: '/resources/allocation-board',
    title: 'Student 5 (Hager Bassem) — Resource Management',
    sub: 'Allocations & Webhook Inspector',
  },
  {
    href: '/intelligence/live-notifications',
    title: 'Student 6 (Rana Mohamed) — Operational Intel',
    sub: 'Notifications & KPIs',
  },
  {
    href: '/digital-twin',
    title: '3D Smart-City Digital Twin',
    sub: 'Interactive Three.js city visualization (Read-Only)',
  },
  {
    href: '/system/rendering-lab',
    title: 'Rendering Lab (24 Pages)',
    sub: 'CSR / SSR / SSG / ISR architecture showcase',
  },
  {
    href: '/system/academic-review',
    title: 'CS425 Academic Review',
    sub: 'Per-student microservices & grading summary',
  },
];

export default function CommandCenterPage() {
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const user = useAuthStore((s) => s.user);
  const roleExp = ROLE_EXPERIENCE[user?.role ?? UserRole.SUPER_ADMIN];

  const incidentsQuery = useQuery({
    queryKey: ['dashboard-incidents'],
    queryFn: () => apiFetch<{ items: IncidentContract[]; total: number }>('/incidents?limit=10'),
    retry: false,
  });

  const incidentStatsQuery = useQuery({
    queryKey: ['dashboard-incident-stats'],
    queryFn: () => apiFetch<{ total: number; active: number; critical: number }>('/incidents/statistics'),
    retry: false,
  });

  const deviceStatsQuery = useQuery({
    queryKey: ['dashboard-device-stats'],
    queryFn: () => apiFetch<{ total: number; online: number }>('/devices/statistics'),
    retry: false,
  });

  const dispatchStatsQuery = useQuery({
    queryKey: ['dashboard-dispatch-stats'],
    queryFn: () => apiFetch<{ total: number; active: number }>('/dispatch/statistics'),
    retry: false,
  });

  const resourceStatsQuery = useQuery({
    queryKey: ['dashboard-resource-stats'],
    queryFn: () => apiFetch<{ totalItems: number; lowStockCount: number }>('/resources/statistics'),
    retry: false,
  });

  const items = (incidentsQuery.data?.items ?? []).filter((inc) =>
    severityFilter === 'ALL' ? true : inc.severity === severityFilter,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-nexus-text">{roleExp.title}</h1>
            {user && (
              <span className="rounded border border-nexus-primary/40 bg-nexus-primary/10 px-2 py-0.5 text-[11px] font-semibold text-nexus-primary">
                {user.role}
              </span>
            )}
          </div>
          <p className="text-sm text-nexus-muted">{roleExp.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={roleExp.primaryCta.href}
            className="rounded-md border border-nexus-primary/40 bg-nexus-primary/10 px-3 py-1.5 text-xs font-medium text-nexus-primary hover:bg-nexus-primary/20"
          >
            {roleExp.primaryCta.label}
          </Link>
          <Link
            href="/system/rendering-lab"
            className="rounded-md border border-nexus-border bg-nexus-elevated px-3 py-1.5 text-xs font-medium text-nexus-text hover:border-nexus-primary"
          >
            Rendering Lab (24 Pages)
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <KpiCard
          label="Active Incidents"
          value={incidentStatsQuery.data?.active ?? '—'}
          sublabel="Incident Service (4101)"
          accent="cyan"
        />
        <KpiCard
          label="Critical Incidents"
          value={incidentStatsQuery.data?.critical ?? '—'}
          sublabel="Requires immediate review"
          accent="red"
        />
        <KpiCard
          label="Online Sensors"
          value={deviceStatsQuery.data?.online ?? '—'}
          sublabel={`Of ${deviceStatsQuery.data?.total ?? 0} total`}
          accent="green"
        />
        <KpiCard
          label="Active Dispatches"
          value={dispatchStatsQuery.data?.active ?? '—'}
          sublabel="Dispatch Service (4301)"
          accent="blue"
        />
        <KpiCard
          label="Resource Items"
          value={resourceStatsQuery.data?.totalItems ?? '—'}
          sublabel={`${resourceStatsQuery.data?.lowStockCount ?? 0} low stock`}
          accent="amber"
        />
        <KpiCard
          label="Total Incidents"
          value={incidentStatsQuery.data?.total ?? '—'}
          sublabel="Persisted records"
          accent="cyan"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel
            title="Live Incident Feed"
            action={
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="rounded border border-nexus-border bg-nexus-bg px-2.5 py-1 text-xs text-nexus-text"
              >
                <option value="ALL">All Severities</option>
                <option value="CRITICAL">CRITICAL</option>
                <option value="HIGH">HIGH</option>
                <option value="MODERATE">MODERATE</option>
                <option value="LOW">LOW</option>
              </select>
            }
          >
            {incidentsQuery.isError ? (
              <EmptyState message="Sign in via /login and ensure API Gateway (4000) and Incident Service (4101) are running to view live persisted incidents." />
            ) : items.length === 0 ? (
              <EmptyState message="No incidents match the current filter." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-nexus-border text-nexus-muted">
                    <tr>
                      <th className="py-2 pr-4">ID</th>
                      <th className="py-2 pr-4">Title</th>
                      <th className="py-2 pr-4">Severity</th>
                      <th className="py-2 pr-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-nexus-border/50">
                    {items.map((inc) => (
                      <tr key={inc.incidentId} className="hover:bg-nexus-elevated/40">
                        <td className="py-2.5 pr-4 font-mono text-nexus-primary">
                          <Link href={`/incidents/${inc.incidentId}`} className="hover:underline">
                            {inc.incidentId}
                          </Link>
                        </td>
                        <td className="py-2.5 pr-4 text-nexus-text">{inc.title}</td>
                        <td className="py-2.5 pr-4">
                          <StatusBadge status={inc.severity} />
                        </td>
                        <td className="py-2.5 pr-4">
                          <StatusBadge status={inc.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        <Panel title={user?.role === UserRole.OBSERVER ? 'Observer Views (Read-Only)' : 'Assigned Workspaces'}>
          <div className="space-y-2.5 text-xs">
            {WORKSPACE_CARDS.filter((c) => roleExp.allowedWorkspaces.includes(c.href)).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-md border border-nexus-border bg-nexus-elevated/50 p-3 hover:border-nexus-primary"
              >
                <p className="font-semibold text-nexus-text">{item.title}</p>
                <p className="mt-0.5 text-nexus-muted">{item.sub}</p>
              </Link>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
