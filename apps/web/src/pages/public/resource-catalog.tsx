import { GetStaticProps } from 'next';
import React from 'react';
import { PublicStatsProps, PublicStatsTemplate } from '../../components/templates/PublicStatsTemplate';
import { serverFetch } from '../../lib/api';

export const getStaticProps: GetStaticProps<PublicStatsProps> = async () => {
  const res = await serverFetch<{ totalItems: number; lowStockCount: number }>('/resources/statistics');
  const s = res.ok ? res.data : { totalItems: 0, lowStockCount: 0 };

  return {
    props: {
      student: 'Student 5',
      domain: 'Resource Management',
      title: 'Public Resource Catalog Summary',
      generatedAt: new Date().toISOString(),
      sourceMode: res.ok ? 'live-api' : 'fallback',
      metrics: [
        { label: 'Catalog Items', value: s.totalItems },
        { label: 'Low-Stock Alerts', value: s.lowStockCount },
        { label: 'Webhook Auth', value: 'HMAC-SHA256' },
        { label: 'Replay Window', value: '300s' },
      ],
    },
    revalidate: 60,
  };
};

export default function PublicResourceCatalogPage(props: PublicStatsProps) {
  return <PublicStatsTemplate {...props} />;
}
