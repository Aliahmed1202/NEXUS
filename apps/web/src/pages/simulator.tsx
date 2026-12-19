import { IncidentSeverity, IncidentType } from '@nexus/shared-types';
import React, { useState } from 'react';
import { Panel, StatusBadge } from '../components/ui/Cards';
import { apiFetch } from '../lib/api';

const SCENARIOS = [
  {
    id: 'SCEN-A',
    name: 'Scenario A — Environmental Anomaly',
    description: 'Simulates abnormal smoke telemetry → automatic sensor incident → risk assessment.',
    metric: 'smoke',
    value: 540,
    unit: 'ppm',
    incidentType: IncidentType.ENVIRONMENTAL_HAZARD,
  },
  {
    id: 'SCEN-B',
    name: 'Scenario B — Infrastructure Failure',
    description: 'Simulates abnormal power reading → infrastructure incident → dispatch request.',
    metric: 'power',
    value: 310,
    unit: 'V',
    incidentType: IncidentType.POWER_OUTAGE,
  },
  {
    id: 'SCEN-C',
    name: 'Scenario C — Flood Simulation',
    description: 'Simulates riverfront water-level surge exceeding flood thresholds.',
    metric: 'water_level',
    value: 4.8,
    unit: 'm',
    incidentType: IncidentType.FLOOD,
  },
];

export default function SimulatorPage() {
  const [logs, setLogs] = useState<string[]>([]);
  const [running, setRunning] = useState(false);

  async function runScenario(scenario: (typeof SCENARIOS)[number]) {
    setRunning(true);
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] Starting ${scenario.name}...`, ...prev]);
    try {
      await apiFetch('/telemetry/readings', {
        method: 'POST',
        body: JSON.stringify({
          deviceId: `DEV-${scenario.id}`,
          metric: scenario.metric,
          value: scenario.value,
          unit: scenario.unit,
          scenarioId: scenario.id,
        }),
      });
      setLogs((prev) => [
        `[${new Date().toLocaleTimeString()}] Telemetry ingested (${scenario.metric}=${scenario.value}${scenario.unit})`,
        ...prev,
      ]);

      await apiFetch('/incidents', {
        method: 'POST',
        body: JSON.stringify({
          title: `${scenario.name} Alert`,
          description: scenario.description,
          type: scenario.incidentType,
          severity: IncidentSeverity.HIGH,
          source: 'SIMULATION',
          scenarioId: scenario.id,
        }),
      });
      setLogs((prev) => [
        `[${new Date().toLocaleTimeString()}] Simulated incident created with scenarioId=${scenario.id}`,
        ...prev,
      ]);
    } catch (err) {
      setLogs((prev) => [
        `[${new Date().toLocaleTimeString()}] Simulation step failed: ${(err as Error).message} (Sign in via /login and ensure backend services are running)`,
        ...prev,
      ]);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-nexus-text">Scenario Simulator</h1>
        <p className="text-sm text-nexus-muted">
          Controlled end-to-end simulation using real NEXUS APIs (all records flagged with scenarioId)
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {SCENARIOS.map((s) => (
          <Panel key={s.id} title={s.id} action={<StatusBadge status="SIMULATION" />}>
            <p className="text-sm font-semibold text-nexus-text">{s.name}</p>
            <p className="mt-2 text-xs text-nexus-muted">{s.description}</p>
            <button
              type="button"
              disabled={running}
              onClick={() => void runScenario(s)}
              className="mt-4 w-full rounded bg-nexus-primary py-2 text-xs font-semibold text-nexus-bg hover:opacity-90 disabled:opacity-50"
            >
              {running ? 'Running...' : `Trigger ${s.id}`}
            </button>
          </Panel>
        ))}
      </div>

      <Panel title="Simulation Event Timeline">
        {logs.length === 0 ? (
          <p className="text-xs text-nexus-muted">Trigger a scenario above to view live execution logs.</p>
        ) : (
          <ul className="space-y-1.5 font-mono text-xs text-nexus-text">
            {logs.map((entry, idx) => (
              <li key={idx} className="rounded bg-nexus-bg px-3 py-1.5">
                {entry}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
