#!/usr/bin/env node
/**
 * NEXUS Deterministic Seed Script
 * Seeds simulated smart-city zones, IoT devices, response teams, resources, and sample incidents
 * through the API Gateway (never directly mutating service databases).
 */

const API_BASE = (process.env.API_BASE_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '');
const SEED_EMAIL = process.env.SEED_EMAIL ?? 'seed-admin@nexus.city';
const SEED_PASSWORD = process.env.SEED_PASSWORD ?? 'NexusSeedPass123!';
const SEED_NUM = Number(process.env.SEED_VALUE ?? 42);

// Mulberry32 deterministic PRNG
function createPrng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = createPrng(SEED_NUM);

async function api(path, token, body) {
  const resp = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  return resp.json().catch(() => ({ ok: resp.ok, status: resp.status }));
}

async function main() {
  console.log(`Seeding NEXUS via ${API_BASE} (deterministic seed=${SEED_NUM})...`);

  await api('/auth/register', null, {
    email: SEED_EMAIL,
    password: SEED_PASSWORD,
    fullName: 'NEXUS Seed Administrator',
  });

  const login = await api('/auth/login', null, {
    email: SEED_EMAIL,
    password: SEED_PASSWORD,
  });

  const token = login?.data?.accessToken;
  if (!token) {
    console.error('Could not authenticate seed user. Ensure api-gateway (4000) and auth-service (4001) are running.');
    process.exit(1);
  }

  for (let i = 1; i <= 8; i++) {
    await api('/locations', token, {
      name: `City Sector ${i} Hub`,
      zoneId: `ZONE-0${i}`,
      longitude: Number((31.2 + rand() * 0.1).toFixed(4)),
      latitude: Number((30.0 + rand() * 0.1).toFixed(4)),
      riskWeight: Number((0.2 + rand() * 0.6).toFixed(2)),
    });
  }

  const deviceTypes = ['TEMPERATURE', 'SMOKE', 'WATER_LEVEL', 'AIR_QUALITY', 'POWER_MONITOR'];
  for (let i = 1; i <= 15; i++) {
    await api('/devices', token, {
      name: `Simulated Sensor ${i}`,
      type: deviceTypes[i % deviceTypes.length],
      locationId: `ZONE-0${(i % 8) + 1}`,
      batteryLevel: Math.round(70 + rand() * 30),
    });
  }

  const teamTypes = ['FIRE_RESPONSE', 'MEDICAL_RESPONSE', 'INFRASTRUCTURE_SUPPORT', 'ENVIRONMENTAL_RESPONSE'];
  for (let i = 1; i <= 6; i++) {
    await api('/teams', token, {
      name: `Response Unit ${i}`,
      type: teamTypes[i % teamTypes.length],
      zoneId: `ZONE-0${(i % 8) + 1}`,
    });
  }

  for (let i = 1; i <= 8; i++) {
    await api('/resources', token, {
      name: `Emergency Supply Kit #${i}`,
      category: 'General emergency supplies',
      availableQuantity: Math.round(15 + rand() * 25),
      lowStockThreshold: 5,
    });
  }

  await api('/incidents', token, {
    title: 'Seeded Substation Thermal Alert',
    description: 'Deterministic simulation incident created by tools/seed/seed-city.mjs',
    type: 'POWER_OUTAGE',
    severity: 'HIGH',
    source: 'SIMULATION',
    scenarioId: `SEED-${SEED_NUM}`,
  });

  console.log('Deterministic seed complete.');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
