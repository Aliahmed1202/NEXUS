import { GetStaticProps } from 'next';
import React from 'react';
import { GuideProps, GuideTemplate } from '../../components/templates/GuideTemplate';

export const getStaticProps: GetStaticProps<GuideProps> = async () => ({
  props: {
    student: 'Student 2',
    domain: 'Smart IoT',
    title: 'Smart City IoT Sensor & Telemetry Guide',
    summary: 'Simulated sensor types, MQTT topic conventions, and threshold anomaly detection.',
    generatedAt: new Date().toISOString(),
    liveRoute: '/iot/live-monitor',
    sections: [
      {
        heading: '1. Supported Sensor Types',
        body: 'NEXUS simulates temperature, smoke, water-level, air-quality, power-monitor, weather, and traffic sensors with heartbeat and battery health tracking.',
      },
      {
        heading: '2. MQTT & Anomaly Pipeline',
        body: 'Readings exceeding expected metric bounds generate anomaly_events and publish telemetry.anomaly.detected to RabbitMQ for automated incident creation.',
      },
    ],
  },
});

export default function IotDevicesGuidePage(props: GuideProps) {
  return <GuideTemplate {...props} />;
}
