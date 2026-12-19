import { GetServerSideProps } from 'next';
import Link from 'next/link';
import React from 'react';
import { EmptyState, Panel, RenderingBadge } from '../../../components/ui/Cards';
import { serverFetch } from '../../../lib/api';

interface ReportRecord {
  reportId: string;
  reportType: string;
  title: string;
  summaryData: Record<string, unknown>;
}

interface Props {
  id: string;
  report: ReportRecord | null;
  renderedAt: string;
  error: string | null;
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  ctx.res.setHeader('Cache-Control', 'private, no-store');
  const id = String(ctx.params?.id ?? 'RPT-DEMO-001');
  const res = await serverFetch<ReportRecord>(`/analytics/reports/${id}`);
  return {
    props: {
      id,
      report: res.ok ? res.data : null,
      renderedAt: new Date().toISOString(),
      error: res.ok ? null : res.error,
    },
  };
};

export default function OperationalReportSsrPage({ id, report, renderedAt, error }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <RenderingBadge method="SSR" />
            <span className="text-xs text-nexus-muted">Student 6 — Operational Report</span>
          </div>
          <h1 className="text-2xl font-bold text-nexus-text">Report {id}</h1>
          <p className="text-xs text-nexus-muted">Server-side rendered at {renderedAt}</p>
        </div>
        <Link href="/intelligence/live-notifications" className="text-xs text-nexus-primary hover:underline">
          ← Back to Notifications
        </Link>
      </div>
      <Panel title="Generated Report Record">
        {report ? (
          <pre className="overflow-x-auto rounded bg-nexus-bg p-4 text-xs text-nexus-primary">
            {JSON.stringify(report, null, 2)}
          </pre>
        ) : (
          <EmptyState message={`SSR queried /analytics/reports/${id}: ${error ?? 'Not found or auth required.'}`} />
        )}
      </Panel>
    </div>
  );
}
