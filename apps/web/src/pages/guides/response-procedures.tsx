import { GetStaticProps } from 'next';
import React from 'react';
import { GuideProps, GuideTemplate } from '../../components/templates/GuideTemplate';

export const getStaticProps: GetStaticProps<GuideProps> = async () => ({
  props: {
    student: 'Student 3',
    domain: 'Emergency Response',
    title: 'Emergency Dispatch & Response Team Procedures',
    summary: 'Dispatch prioritization, team capability matching, and short-polling status synchronization.',
    generatedAt: new Date().toISOString(),
    liveRoute: '/response/live-board',
    sections: [
      {
        heading: '1. Dispatch Workflow',
        body: 'Operators create dispatch requests for verified incidents, assign available response teams, and track ACCEPTED, EN_ROUTE, ON_SITE, and COMPLETED milestones.',
      },
      {
        heading: '2. Cross-Service Coordination',
        body: 'Dispatch Service integrates with Route Planning Service for ETA estimation and receives signed webhooks from Allocation Service when resources are approved.',
      },
    ],
  },
});

export default function ResponseProceduresGuidePage(props: GuideProps) {
  return <GuideTemplate {...props} />;
}
