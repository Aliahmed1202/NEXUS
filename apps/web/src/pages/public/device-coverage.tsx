import { GetStaticProps } from 'next';
import React from 'react';
import { PublicStatsProps, PublicStatsTemplate } from '../../components/templates/PublicStatsTemplate';
import { serverFetch } from '../../lib/api';

export const getStaticProps: GetStaticProps<PublicStatsProps> = async () => {
  const res = await serverFetch<{ total: number; online: number; warning: number; offline: number }>(
    '/devices/statistics',
  );
  const s = res.ok ? res.data : { total: 0, online: 0, warning: 0, offline: 0 };

  return {
    props: {
      student: 'Student 2',
      domain: 'Smart IoT',
      title: 'Public IoT Device Coverage',
      generatedAt: new Date().toISOString(),
      sourceMode: res.ok ? 'live-api' : 'fallback',
      metrics: [
        { label: 'Total Sensors', value: s.total },
        { label: 'Online', value: s.online },
        { label: 'Warning', value: s.warning },
        { label: 'Offline', value: s.offline },
      ],
    },
    revalidate: 60,
  };
};

export default function PublicDeviceCoveragePage(props: PublicStatsProps) {
  return <PublicStatsTemplate {...props} />;
}
