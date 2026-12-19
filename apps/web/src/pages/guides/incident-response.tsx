import { GetStaticProps } from 'next';
import React from 'react';
import { GuideProps, GuideTemplate } from '../../components/templates/GuideTemplate';

export const getStaticProps: GetStaticProps<GuideProps> = async () => ({
  props: {
    student: 'Student 1',
    domain: 'Incident Intelligence',
    title: 'Incident Response & Triage Standard Operating Guide',
    summary: 'Lifecycle stages, severity classification, and explainable risk review procedures.',
    generatedAt: new Date().toISOString(),
    liveRoute: '/incidents/live',
    sections: [
      {
        heading: '1. Incident Lifecycle',
        body: 'Incidents progress from REPORTED through UNDER_REVIEW, VERIFIED, RESPONSE_REQUESTED, RESPONSE_ASSIGNED, IN_PROGRESS, RESOLVED, and CLOSED with versioned audit timelines.',
      },
      {
        heading: '2. Explainable Risk Scoring',
        body: 'Risk Assessment Service computes a 0–100 weighted score across sensor deviation, affected zone weight, and severity. Scores >= 60 require human operator review.',
      },
    ],
  },
});

export default function IncidentResponseGuidePage(props: GuideProps) {
  return <GuideTemplate {...props} />;
}
