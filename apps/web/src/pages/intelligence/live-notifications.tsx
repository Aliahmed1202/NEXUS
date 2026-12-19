import { NotificationContract } from '@nexus/api-contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React from 'react';
import { EmptyState, Panel, RenderingBadge, StatusBadge } from '../../components/ui/Cards';
import { apiFetch } from '../../lib/api';

export default function LiveNotificationsPage() {
  const queryClient = useQueryClient();

  const notificationsQuery = useQuery({
    queryKey: ['live-notifications'],
    queryFn: () => apiFetch<NotificationContract[]>('/notifications'),
    refetchInterval: 8000,
    retry: false,
  });

  const ackMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/notifications/${id}/acknowledge`, { method: 'PATCH' }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['live-notifications'] }),
  });

  const readAllMutation = useMutation({
    mutationFn: () => apiFetch('/notifications/read-all', { method: 'POST', body: '{}' }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['live-notifications'] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <RenderingBadge method="CSR" />
            <span className="text-xs text-nexus-muted">Student 6 — Operational Intelligence</span>
          </div>
          <h1 className="text-2xl font-bold text-nexus-text">Live Operational Notifications</h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => readAllMutation.mutate()}
            className="rounded border border-nexus-border bg-nexus-elevated px-3 py-1.5 text-xs text-nexus-text hover:border-nexus-primary"
          >
            Mark All Read
          </button>
          <Link
            href="/intelligence/reports/RPT-DEMO-001"
            className="rounded bg-nexus-primary px-3 py-1.5 text-xs font-semibold text-nexus-bg"
          >
            Sample SSR Report →
          </Link>
        </div>
      </div>

      <Panel title="Notification Inbox">
        {notificationsQuery.isError ? (
          <EmptyState message="Sign in via /login and start notification-service (4601) to view your operational notifications." />
        ) : (notificationsQuery.data?.length ?? 0) === 0 ? (
          <EmptyState message="No notifications yet." />
        ) : (
          <div className="space-y-2 text-xs">
            {notificationsQuery.data!.map((n) => (
              <div key={n.notificationId} className="flex items-center justify-between rounded border border-nexus-border p-3">
                <div>
                  <p className="font-semibold text-nexus-text">{n.title}</p>
                  <p className="text-nexus-muted">{n.message}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={n.priority} />
                  {!n.acknowledged && (
                    <button
                      type="button"
                      onClick={() => ackMutation.mutate(n.notificationId)}
                      className="rounded bg-nexus-primary px-2.5 py-1 text-[11px] font-semibold text-nexus-bg"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
