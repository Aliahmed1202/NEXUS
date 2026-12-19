import { GetStaticProps } from 'next';
import React from 'react';
import { PublicStatsProps, PublicStatsTemplate } from '../../components/templates/PublicStatsTemplate';
import { serverFetch } from '../../lib/api';

export const getStaticProps: GetStaticProps<PublicStatsProps> = async () => {
  const res = await serverFetch<{ total: number; pending: number; active: number; completed: number }>(
    '/dispatch/statistics',
  );
  const s = res.ok ? res.data : { total: 0, pending: 0, active: 0, completed: 0 };

  return {
    props: {
      student: 'Student 3',
      domain: 'Emergency Response',
      title: 'Public Response Capabilities',
      generatedAt: new Date().toISOString(),
      sourceMode: res.ok ? 'live-api' : 'fallback',
      metrics: [
        { label: 'Total Dispatches', value: s.total },
        { label: 'Pending', value: s.pending },
        { label: 'Active Missions', value: s.active },
        { label: 'Completed', value: s.completed },
      ],
    },
    revalidate: 60,
  };
};

export default function PublicResponseCapabilitiesPage(props: PublicStatsProps) {
  return <PublicStatsTemplate {...props} />;
}
