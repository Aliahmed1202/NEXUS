import { GetStaticProps } from 'next';
import React from 'react';
import { GuideProps, GuideTemplate } from '../../components/templates/GuideTemplate';

export const getStaticProps: GetStaticProps<GuideProps> = async () => ({
  props: {
    student: 'Student 6',
    domain: 'Operational Intelligence',
    title: 'Operational Intelligence, Notifications & KPI Guide',
    summary: 'Event-driven notification deduplication, acknowledgment tracking, and analytical read models.',
    generatedAt: new Date().toISOString(),
    liveRoute: '/intelligence/live-notifications',
    sections: [
      {
        heading: '1. Notification Deduplication',
        body: 'Notification Service subscribes to critical RabbitMQ events and deduplicates repeated alerts within a 5-minute window using deduplicationKey.',
      },
      {
        heading: '2. Analytical Read Models',
        body: 'Analytics Service consumes all domain events (#) idempotently to maintain daily_metrics and generate persisted operational reports.',
      },
    ],
  },
});

export default function OperationalIntelligenceGuidePage(props: GuideProps) {
  return <GuideTemplate {...props} />;
}
