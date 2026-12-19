import React from 'react';
import { RenderingMethod } from '../../lib/rendering-catalog';

export function KpiCard({
  label,
  value,
  sublabel,
  accent = 'cyan',
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  accent?: 'cyan' | 'blue' | 'green' | 'amber' | 'red';
}) {
  const accentMap = {
    cyan: 'border-t-nexus-primary text-nexus-primary',
    blue: 'border-t-nexus-secondary text-nexus-secondary',
    green: 'border-t-nexus-success text-nexus-success',
    amber: 'border-t-nexus-warning text-nexus-warning',
    red: 'border-t-nexus-critical text-nexus-critical',
  };

  return (
    <div
      className={`rounded-lg border border-nexus-border border-t-2 bg-nexus-surface p-4 ${accentMap[accent]}`}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-nexus-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold text-nexus-text">{value}</p>
      {sublabel && <p className="mt-1 text-xs text-nexus-muted">{sublabel}</p>}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-nexus-border bg-nexus-surface p-5">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-nexus-border pb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-nexus-text">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const upper = status.toUpperCase();
  let cls = 'bg-nexus-elevated text-nexus-muted border-nexus-border';
  if (['UP', 'ONLINE', 'RESOLVED', 'COMPLETED', 'AVAILABLE', 'APPROVED', 'LOW', 'TESTED'].includes(upper)) {
    cls = 'bg-nexus-success/10 text-nexus-success border-nexus-success/40';
  } else if (['CRITICAL', 'DOWN', 'FAULT', 'REJECTED', 'URGENT'].includes(upper)) {
    cls = 'bg-nexus-critical/10 text-nexus-critical border-nexus-critical/40';
  } else if (['WARNING', 'HIGH', 'PENDING', 'MODERATE', 'EN_ROUTE', 'IN_PROGRESS'].includes(upper)) {
    cls = 'bg-nexus-warning/10 text-nexus-warning border-nexus-warning/40';
  } else if (['VERIFIED', 'ASSIGNED', 'DEPLOYED', 'IMPLEMENTED'].includes(upper)) {
    cls = 'bg-nexus-primary/10 text-nexus-primary border-nexus-primary/40';
  }

  return (
    <span className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${cls}`}>
      {status}
    </span>
  );
}

export function RenderingBadge({ method }: { method: RenderingMethod }) {
  const styles: Record<RenderingMethod, string> = {
    CSR: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    SSR: 'bg-blue-500/15 text-blue-300 border-blue-500/40',
    SSG: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    ISR: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  };
  return (
    <span className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-semibold ${styles[method]}`}>
      {method}
    </span>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-dashed border-nexus-border bg-nexus-bg/40 p-6 text-center text-sm text-nexus-muted">
      {message}
    </div>
  );
}
