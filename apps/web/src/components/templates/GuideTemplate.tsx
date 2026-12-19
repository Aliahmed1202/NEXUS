import Link from 'next/link';
import React from 'react';
import { Panel, RenderingBadge } from '../ui/Cards';

export interface GuideProps {
  student: string;
  domain: string;
  title: string;
  summary: string;
  generatedAt: string;
  sections: Array<{ heading: string; body: string }>;
  liveRoute: string;
}

export function GuideTemplate({
  student,
  domain,
  title,
  summary,
  generatedAt,
  sections,
  liveRoute,
}: GuideProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <RenderingBadge method="SSG" />
            <span className="text-xs text-nexus-muted">
              {student} — {domain}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-nexus-text">{title}</h1>
          <p className="mt-1 text-sm text-nexus-muted">{summary}</p>
        </div>
        <Link
          href={liveRoute}
          className="rounded-md bg-nexus-primary px-3 py-1.5 text-xs font-semibold text-nexus-bg"
        >
          Open Live CSR Workspace →
        </Link>
      </div>

      <div className="rounded border border-nexus-border bg-nexus-surface px-4 py-2 text-xs text-nexus-muted">
        Static HTML generated at build time via <code>getStaticProps</code>: <span className="font-mono text-nexus-primary">{generatedAt}</span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {sections.map((sec) => (
          <Panel key={sec.heading} title={sec.heading}>
            <p className="text-sm leading-relaxed text-nexus-muted">{sec.body}</p>
          </Panel>
        ))}
      </div>
    </div>
  );
}
