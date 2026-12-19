import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import React, { useEffect, useRef, useState } from 'react';

interface MapMarker {
  id: string;
  name: string;
  coordinates: [number, number];
}

export function CityMap({ markers }: { markers: MapMarker[] }) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    let map: maplibregl.Map;
    try {
      maplibregl.setWorkerUrl('/maplibre-gl-worker.mjs');
      map = new maplibregl.Map({
        container,
        style: {
          version: 8,
          sources: {},
          layers: [
            {
              id: 'background',
              type: 'background',
              paint: { 'background-color': '#07111F' },
            },
          ],
        },
        center: [31.2357, 30.0444],
        zoom: 11,
      });

      markers.forEach((m) => {
        new maplibregl.Marker({ color: '#22D3EE' })
          .setLngLat(m.coordinates)
          .setPopup(new maplibregl.Popup().setText(`${m.id}: ${m.name}`))
          .addTo(map);
      });
    } catch (err) {
      setMapError((err as Error).message);
      return;
    }

    return () => {
      map.remove();
    };
  }, [markers]);

  if (mapError) {
    return (
      <div className="rounded-lg border border-nexus-border bg-nexus-bg p-6 text-xs text-nexus-muted">
        MapLibre WebGL context unavailable ({mapError}). Showing coordinate list below.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-nexus-border">
      <div ref={mapContainerRef} className="h-72 w-full" />
    </div>
  );
}
