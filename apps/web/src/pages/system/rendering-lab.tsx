import Link from 'next/link';
import React, { useState } from 'react';
import { Panel, RenderingBadge } from '../../components/ui/Cards';
import { RENDERING_CATALOG, RenderingMethod } from '../../lib/rendering-catalog';

export default function RenderingLabPage() {
  const [filter, setFilter] = useState<'ALL' | RenderingMethod>('ALL');
  const filtered = RENDERING_CATALOG.filter((item) => (filter === 'ALL' ? true : item.method === filter));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-nexus-text">Next.js Rendering Lab (24 Pages)</h1>
          <p className="text-sm text-nexus-muted">
            Explicit demonstration of CSR, SSR (`getServerSideProps`), SSG (`getStaticProps`), and ISR (`revalidate: 60`) across all 6 students.
          </p>
        </div>
        <div className="flex gap-2">
          {(['ALL', 'CSR', 'SSR', 'SSG', 'ISR'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setFilter(m)}
              className={`rounded border px-3 py-1 text-xs font-medium ${
                filter === m
                  ? 'border-nexus-primary bg-nexus-primary text-nexus-bg'
                  : 'border-nexus-border bg-nexus-surface text-nexus-muted hover:text-nexus-text'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <Panel title={`Registered Rendering Pages (${filtered.length} / 24)`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-nexus-border text-nexus-muted">
              <tr>
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Method</th>
                <th className="py-2 pr-4">Route</th>
                <th className="py-2 pr-4">Source File</th>
                <th className="py-2 pr-4">Data-Fetching Strategy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-nexus-border/50">
              {filtered.map((entry) => (
                <tr key={entry.route} className="hover:bg-nexus-elevated/40">
                  <td className="py-2.5 pr-4 font-medium text-nexus-text">{entry.student}</td>
                  <td className="py-2.5 pr-4">
                    <RenderingBadge method={entry.method} />
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-nexus-primary">
                    <Link href={entry.sampleLink} className="hover:underline">
                      {entry.route}
                    </Link>
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-nexus-muted">{entry.sourceFile}</td>
                  <td className="py-2.5 pr-4 text-nexus-muted">{entry.strategy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
