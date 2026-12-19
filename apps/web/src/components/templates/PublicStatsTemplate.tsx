import React from 'react';
import { KpiCard, Panel, RenderingBadge } from '../ui/Cards';

export interface PublicStatsProps {
  student: string;
  domain: string;
  title: string;
  generatedAt: string;
  sourceMode: 'live-api' | 'fallback';
  metrics: Array<{ label: string; value: string | number; sublabel?: string }>;
}

export function PublicStatsTemplate({
  student,
  domain,
  title,
  generatedAt,
  sourceMode,
  metrics,
}: PublicStatsProps) {
  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex items-center gap-2">
          <RenderingBadge method="ISR" />
          <span className="text-xs text-nexus-muted">
            {student} — {domain}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-nexus-text">{title}</h1>
        <p className="mt-1 text-sm text-nexus-muted">
          Incremental Static Regeneration (<code>revalidate: 60</code>) public aggregated dataset
        </p>
      </div>

      <div className="rounded border border-nexus-border bg-nexus-surface px-4 py-2 text-xs text-nexus-muted">
        Generated at: <span className="font-mono text-nexus-primary">{generatedAt}</span> • Data source:{' '}
        <span className="font-mono text-nexus-text">{sourceMode}</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <KpiCard key={m.label} label={m.label} value={m.value} sublabel={m.sublabel} />
        ))}
      </div>

      <Panel title="ISR Caching Behavior">
        <p className="text-sm text-nexus-muted">
          This page is pre-rendered and cached for 60 seconds. Subsequent requests trigger background regeneration without blocking visitors, and safely fall back if the backend service is temporarily unavailable during build.
        </p>
      </Panel>
    </div>
  );
}
