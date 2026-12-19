import { GetStaticProps } from 'next';
import React from 'react';
import { PublicStatsProps, PublicStatsTemplate } from '../../components/templates/PublicStatsTemplate';
import { serverFetch } from '../../lib/api';

export const getStaticProps: GetStaticProps<PublicStatsProps> = async () => {
  const res = await serverFetch<{
    totalEventsProcessed: number;
    activeIncidents: number;
    resolvedIncidents: number;
    anomaliesDetected: number;
  }>('/analytics/overview');

  const s = res.ok
    ? res.data
    : { totalEventsProcessed: 0, activeIncidents: 0, resolvedIncidents: 0, anomaliesDetected: 0 };

  return {
    props: {
      student: 'Student 6',
      domain: 'Operational Intelligence',
      title: 'Public Operational Trends',
      generatedAt: new Date().toISOString(),
      sourceMode: res.ok ? 'live-api' : 'fallback',
      metrics: [
        { label: 'Events Processed', value: s.totalEventsProcessed },
        { label: 'Daily Incidents', value: s.activeIncidents },
        { label: 'Resolved Incidents', value: s.resolvedIncidents },
        { label: 'Anomalies Detected', value: s.anomaliesDetected },
      ],
    },
    revalidate: 60,
  };
};

export default function PublicOperationalTrendsPage(props: PublicStatsProps) {
  return <PublicStatsTemplate {...props} />;
}
