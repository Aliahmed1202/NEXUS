import { GetStaticProps } from 'next';
import React from 'react';
import { GuideProps, GuideTemplate } from '../../components/templates/GuideTemplate';

export const getStaticProps: GetStaticProps<GuideProps> = async () => ({
  props: {
    student: 'Student 5',
    domain: 'Resource Management',
    title: 'Emergency Resource Allocation & Signed Webhook Guide',
    summary: 'Atomic inventory reservations, idempotency keys, and HMAC-SHA256 webhook security.',
    generatedAt: new Date().toISOString(),
    liveRoute: '/resources/allocation-board',
    sections: [
      {
        heading: '1. Atomic Stock & Idempotency',
        body: 'Resource Service uses atomic MongoDB $inc updates with non-negative stock guards, while Allocation Service enforces unique idempotencyKeys to prevent double allocation.',
      },
      {
        heading: '2. Signed HTTP Webhooks',
        body: 'Upon allocation approval, Allocation Service signs payloads with HMAC-SHA256 (x-nexus-signature + x-nexus-timestamp) and verifies a 5-minute replay window at Dispatch Service.',
      },
    ],
  },
});

export default function ResourceManagementGuidePage(props: GuideProps) {
  return <GuideTemplate {...props} />;
}
