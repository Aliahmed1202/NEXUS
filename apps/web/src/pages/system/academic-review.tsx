import React from 'react';
import { Panel, StatusBadge } from '../../components/ui/Cards';

const STUDENTS = [
  {
    name: 'Student 1 (TBD)',
    domain: 'Incident Intelligence',
    services: ['incident-service (4101)', 'risk-service (4102)'],
    dbs: ['nexus_incidents_db', 'nexus_risk_db'],
    realtime: 'HTTP Long Polling',
    status: 'IMPLEMENTED',
  },
  {
    name: 'Student 2 (TBD)',
    domain: 'Smart IoT',
    services: ['device-service (4201)', 'telemetry-service (4202)'],
    dbs: ['nexus_devices_db', 'nexus_telemetry_db'],
    realtime: 'WebSockets (+ MQTT)',
    status: 'IMPLEMENTED',
  },
  {
    name: 'Student 3 (TBD)',
    domain: 'Emergency Response',
    services: ['dispatch-service (4301)', 'team-service (4302)'],
    dbs: ['nexus_dispatch_db', 'nexus_teams_db'],
    realtime: 'HTTP Short Polling (4s)',
    status: 'IMPLEMENTED',
  },
  {
    name: 'Student 4 (TBD)',
    domain: 'Geographic Intelligence',
    services: ['location-service (4401)', 'route-service (4402)'],
    dbs: ['nexus_locations_db', 'nexus_routes_db'],
    realtime: 'Server-Sent Events (Geo)',
    status: 'IMPLEMENTED',
  },
  {
    name: 'Student 5 (TBD)',
    domain: 'Resource Management',
    services: ['resource-service (4501)', 'allocation-service (4502)'],
    dbs: ['nexus_resources_db', 'nexus_allocations_db'],
    realtime: 'HTTP Webhooks (HMAC-SHA256)',
    status: 'IMPLEMENTED',
  },
  {
    name: 'Student 6 (TBD)',
    domain: 'Operational Intelligence',
    services: ['notification-service (4601)', 'analytics-service (4602)'],
    dbs: ['nexus_notifications_db', 'nexus_analytics_db'],
    realtime: 'Personalized Notification SSE (pending instructor confirmation)',
    status: 'IMPLEMENTED',
  },
];

export default function AcademicReviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-nexus-text">Academic Grading Review (CS425)</h1>
        <p className="text-sm text-nexus-muted">
          Implementation evidence per student — 12 isolated microservices, 12 domain databases, 24 rendering pages, and cross-service integrations.
        </p>
      </div>

      <div className="rounded-lg border border-nexus-warning/40 bg-nexus-warning/10 p-4 text-xs text-nexus-warning">
        <strong>Instructor Confirmation Note:</strong> Student 6 real-time method (Personalized Notification SSE vs. MQTT) is subject to instructor approval per Section 14.3 (currently implemented with Personalized Notification SSE). Phase 7 Deployment is COMPLETE — all 15/15 application services are live on Vercel &amp; Railway (see <code>docs/deployment/DEPLOYMENT_MATRIX.md</code>).
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {STUDENTS.map((s) => (
          <Panel key={s.domain} title={s.name} action={<StatusBadge status={s.status} />}>
            <div className="space-y-2 text-xs">
              <p className="font-semibold text-nexus-primary">{s.domain}</p>
              <p className="text-nexus-muted">
                <strong className="text-nexus-text">Services:</strong> {s.services.join(', ')}
              </p>
              <p className="text-nexus-muted">
                <strong className="text-nexus-text">Databases:</strong> {s.dbs.join(', ')}
              </p>
              <p className="text-nexus-muted">
                <strong className="text-nexus-text">Real-Time:</strong> {s.realtime}
              </p>
              <p className="text-nexus-muted">
                <strong className="text-nexus-text">NestJS 7 Blocks:</strong> Module, Controller, Service, DTO, Pipe, Guard, Interceptor
              </p>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
