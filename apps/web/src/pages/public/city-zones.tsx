import { GetStaticProps } from 'next';
import React from 'react';
import { PublicStatsProps, PublicStatsTemplate } from '../../components/templates/PublicStatsTemplate';
import { serverFetch } from '../../lib/api';

export const getStaticProps: GetStaticProps<PublicStatsProps> = async () => {
  const res = await serverFetch<{ totalRoutes: number; activeRestrictions: number }>(
    '/routes/statistics',
  );
  const s = res.ok ? res.data : { totalRoutes: 0, activeRestrictions: 0 };

  return {
    props: {
      student: 'Student 4',
      domain: 'Geographic Intelligence',
      title: 'Public City Zones & Routing Coverage',
      generatedAt: new Date().toISOString(),
      sourceMode: res.ok ? 'live-api' : 'fallback',
      metrics: [
        { label: 'Simulated City Zones', value: 8 },
        { label: 'Calculated Routes', value: s.totalRoutes },
        { label: 'Active Road Restrictions', value: s.activeRestrictions },
        { label: 'Coordinate Standard', value: 'GeoJSON' },
      ],
    },
    revalidate: 60,
  };
};

export default function PublicCityZonesPage(props: PublicStatsProps) {
  return <PublicStatsTemplate {...props} />;
}
