import dynamic from 'next/dynamic';
import React, { useState } from 'react';
import { Panel, StatusBadge } from '../components/ui/Cards';

const CityTwin3D = dynamic(
  () => import('../components/digital-twin/CityTwin3D').then((m) => m.CityTwin3D),
  { ssr: false },
);

const ZONES = [
  { id: 'Z1', name: 'Sector 1 — Downtown Power Grid', risk: 'MODERATE', sensors: 8, incidents: 1 },
  { id: 'Z2', name: 'Sector 2 — Industrial Port', risk: 'HIGH', sensors: 10, incidents: 2 },
  { id: 'Z3', name: 'Sector 3 — Medical District', risk: 'LOW', sensors: 6, incidents: 0 },
  { id: 'Z4', name: 'Sector 4 — Riverfront Floodplain', risk: 'CRITICAL', sensors: 9, incidents: 3 },
];

export default function DigitalTwinPage() {
  const [selectedZone, setSelectedZone] = useState(ZONES[0]);
  const [layers, setLayers] = useState({ sensors: true, incidents: true, teams: true, resources: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-nexus-text">City Digital Twin (3D Three.js + 2D Fallback)</h1>
        <p className="text-sm text-nexus-muted">
          Interactive procedural 3D smart-city visualization with selectable operational layers
        </p>
      </div>

      <CityTwin3D layers={layers} />

      <div className="flex flex-wrap gap-2">
        {(Object.keys(layers) as Array<keyof typeof layers>).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setLayers((prev) => ({ ...prev, [key]: !prev[key] }))}
            className={`rounded border px-3 py-1.5 text-xs font-medium capitalize ${
              layers[key]
                ? 'border-nexus-primary bg-nexus-primary/15 text-nexus-primary'
                : 'border-nexus-border bg-nexus-surface text-nexus-muted'
            }`}
          >
            {key}: {layers[key] ? 'ON' : 'OFF'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setSelectedZone(z)}
              className={`rounded-lg border p-5 text-left transition-colors ${
                selectedZone.id === z.id
                  ? 'border-nexus-primary bg-nexus-elevated'
                  : 'border-nexus-border bg-nexus-surface hover:border-nexus-primary/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-nexus-primary">{z.id}</span>
                <StatusBadge status={z.risk} />
              </div>
              <p className="mt-2 font-semibold text-nexus-text">{z.name}</p>
              <div className="mt-3 flex gap-4 text-xs text-nexus-muted">
                {layers.sensors && <span>Sensors: {z.sensors}</span>}
                {layers.incidents && <span>Incidents: {z.incidents}</span>}
              </div>
            </button>
          ))}
        </div>

        <Panel title={`Selected: ${selectedZone.id}`}>
          <div className="space-y-2 text-xs">
            <p className="text-sm font-semibold text-nexus-text">{selectedZone.name}</p>
            <p className="text-nexus-muted">
              Current Risk Level: <StatusBadge status={selectedZone.risk} />
            </p>
            <p className="text-nexus-muted">Active IoT Sensors: {selectedZone.sensors}</p>
            <p className="text-nexus-muted">Open Incidents: {selectedZone.incidents}</p>
          </div>
        </Panel>
      </div>
    </div>
  );
}
