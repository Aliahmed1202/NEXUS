import { LocationContract } from '@nexus/api-contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { EmptyState, Panel, RenderingBadge, StatusBadge } from '../../components/ui/Cards';
import { API_BASE_URL, apiFetch } from '../../lib/api';
import { useAuthStore } from '../../store/auth.store';

const CityMap = dynamic(
  () => import('../../components/geo/CityMap').then((m) => m.CityMap),
  { ssr: false },
);

export default function GeoLiveMapPage() {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);
  const [name, setName] = useState('');
  const [zoneId, setZoneId] = useState('ZONE-01');
  const [lng, setLng] = useState(31.2357);
  const [lat, setLat] = useState(30.0444);
  const [routeResult, setRouteResult] = useState<{ distanceKm: number; estimatedDurationMinutes: number } | null>(null);
  const [sseConnected, setSseConnected] = useState(false);
  const [geoEvents, setGeoEvents] = useState<string[]>([]);

  useEffect(() => {
    if (!accessToken) return;
    const streamUrl = `${API_BASE_URL.replace(/\/api\/v1$/, '')}/api/v1/locations/events/stream?token=${encodeURIComponent(accessToken)}`;
    const es = new EventSource(streamUrl);
    es.onopen = () => setSseConnected(true);
    es.onerror = () => setSseConnected(false);
    es.addEventListener('geo-update', (evt) => {
      setSseConnected(true);
      setGeoEvents((prev) => [`[${new Date().toLocaleTimeString()}] ${(evt as MessageEvent).data}`, ...prev].slice(0, 5));
      void queryClient.invalidateQueries({ queryKey: ['geo-locations'] });
    });
    return () => es.close();
  }, [queryClient, accessToken]);

  const locationsQuery = useQuery({
    queryKey: ['geo-locations'],
    queryFn: () => apiFetch<LocationContract[]>('/locations'),
    retry: false,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch('/locations', {
        method: 'POST',
        body: JSON.stringify({ name, zoneId, longitude: Number(lng), latitude: Number(lat) }),
      }),
    onSuccess: () => {
      setName('');
      void queryClient.invalidateQueries({ queryKey: ['geo-locations'] });
    },
  });

  const routeMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ distanceKm: number; estimatedDurationMinutes: number }>('/routes/calculate', {
        method: 'POST',
        body: JSON.stringify({ origin: [31.2357, 30.0444], destination: [Number(lng), Number(lat)] }),
      }),
    onSuccess: (data) => setRouteResult(data),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <RenderingBadge method="CSR" />
            <span className="text-xs text-nexus-muted">Student 4 — Geographic Intelligence</span>
          </div>
          <h1 className="text-2xl font-bold text-nexus-text">Geographic Intelligence &amp; Route Planner</h1>
        </div>
        <div className="rounded border border-nexus-border bg-nexus-surface px-3 py-1.5 text-xs">
          Geo SSE: <StatusBadge status={sseConnected ? 'ONLINE' : 'OFFLINE'} />
          {geoEvents.length > 0 && <span className="ml-2 text-nexus-primary">({geoEvents.length} events)</span>}
        </div>
      </div>

      <CityMap
        markers={(locationsQuery.data ?? []).map((loc) => ({
          id: loc.locationId,
          name: loc.name,
          coordinates: loc.coordinates.coordinates,
        }))}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Register City Location (GeoJSON [lng, lat])">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createMutation.mutate();
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Location name"
                className="rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
              />
              <input
                type="text"
                required
                value={zoneId}
                onChange={(e) => setZoneId(e.target.value)}
                placeholder="ZONE-01"
                className="rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.0001"
                value={lng}
                onChange={(e) => setLng(Number(e.target.value))}
                className="rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
              />
              <input
                type="number"
                step="0.0001"
                value={lat}
                onChange={(e) => setLat(Number(e.target.value))}
                className="rounded border border-nexus-border bg-nexus-bg px-3 py-2 text-nexus-text"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="rounded bg-nexus-primary px-4 py-2 font-semibold text-nexus-bg">
                Save Location
              </button>
              <button
                type="button"
                onClick={() => routeMutation.mutate()}
                className="rounded border border-nexus-border bg-nexus-elevated px-4 py-2 text-nexus-text hover:border-nexus-primary"
              >
                Calculate Simulated Route
              </button>
            </div>
            {routeResult && (
              <p className="font-mono text-nexus-primary">
                Simulated Route: {routeResult.distanceKm} km • ETA {routeResult.estimatedDurationMinutes} min
              </p>
            )}
          </form>
        </Panel>

        <Panel title="Registered Locations">
          {locationsQuery.isError ? (
            <EmptyState message="Sign in and start location-service (4401) to view GeoJSON locations." />
          ) : (locationsQuery.data?.length ?? 0) === 0 ? (
            <EmptyState message="No locations registered yet." />
          ) : (
            <div className="space-y-2 text-xs">
              {locationsQuery.data!.map((loc) => (
                <div key={loc.locationId} className="flex items-center justify-between rounded border border-nexus-border p-2.5">
                  <div>
                    <Link href={`/geo/locations/${loc.locationId}`} className="font-mono text-nexus-primary hover:underline">
                      {loc.locationId}
                    </Link>
                    <p className="text-nexus-text">{loc.name} ({loc.zoneId})</p>
                  </div>
                  <span className="font-mono text-nexus-muted">
                    [{loc.coordinates.coordinates[0]}, {loc.coordinates.coordinates[1]}]
                  </span>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
