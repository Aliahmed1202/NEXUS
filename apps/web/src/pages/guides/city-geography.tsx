import { GetStaticProps } from 'next';
import React from 'react';
import { GuideProps, GuideTemplate } from '../../components/templates/GuideTemplate';

export const getStaticProps: GetStaticProps<GuideProps> = async () => ({
  props: {
    student: 'Student 4',
    domain: 'Geographic Intelligence',
    title: 'Smart City Geography & Deterministic Routing Guide',
    summary: 'GeoJSON coordinate standards ([longitude, latitude]), 2dsphere indexing, and simulated routing.',
    generatedAt: new Date().toISOString(),
    liveRoute: '/geo/live-map',
    sections: [
      {
        heading: '1. GeoJSON & 2dsphere Queries',
        body: 'All coordinates are stored in [longitude, latitude] order with MongoDB 2dsphere geospatial indexes enabling /locations/nearby radius queries and GeoJSON FeatureCollection exports.',
      },
      {
        heading: '2. Deterministic Simulated Routing',
        body: 'Route Planning Service computes Haversine distances and simulated travel times adjusted for active road restrictions without fabricating live traffic.',
      },
    ],
  },
});

export default function CityGeographyGuidePage(props: GuideProps) {
  return <GuideTemplate {...props} />;
}
