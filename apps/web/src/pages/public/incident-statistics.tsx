import { GetStaticProps } from 'next';
import React from 'react';
import { PublicStatsProps, PublicStatsTemplate } from '../../components/templates/PublicStatsTemplate';
import { serverFetch } from '../../lib/api';

export const getStaticProps: GetStaticProps<PublicStatsProps> = async () => {
  const res = await serverFetch<{ total: number; active: number; critical: number; resolved: number }>(
    '/incidents/statistics',
  );

  const stats = res.ok ? res.data : { total: 0, active: 0, critical: 0, resolved: 0 };

  return {
    props: {
      student: 'Student 1',
      domain: 'Incident Intelligence',
      title: 'Public Incident Statistics',
      generatedAt: new Date().toISOString(),
      sourceMode: res.ok ? 'live-api' : 'fallback',
      metrics: [
        { label: 'Total Incidents', value: stats.total },
        { label: 'Active Incidents', value: stats.active },
        { label: 'Critical Incidents', value: stats.critical },
        { label: 'Resolved Incidents', value: stats.resolved },
      ],
    },
    revalidate: 60,
  };
};

export default function PublicIncidentStatisticsPage(props: PublicStatsProps) {
  return <PublicStatsTemplate {...props} />;
}
