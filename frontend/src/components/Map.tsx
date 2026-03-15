'use client';
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default Leaflet icon paths in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

import { useMapEvents } from 'react-leaflet';

function MapFocus({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points && points.length > 0) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [points, map]);
  return null;
}

function MapEventHandler({ onMapClick }: { onMapClick?: (lat: number, lon: number) => void }) {
  useMapEvents({
    click(e) {
      if (onMapClick) onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function Map({
  roads,
  traffic,
  fastestRoute,
  ecoRoute,
  onMapClick,
  originPos,
  destPos
}: {
  roads: any;
  traffic: any[];
  fastestRoute: any;
  ecoRoute: any;
  onMapClick?: (lat: number, lon: number) => void;
  originPos?: [number, number] | null;
  destPos?: [number, number] | null;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="h-full w-full bg-slate-100 flex items-center justify-center">Loading Map...</div>;

  const center: [number, number] = [37.7789, -122.4234]; // SF Market St default

  const getTrafficColor = (edgeId: string) => {
    const t = traffic.find((tr) => tr.edge === edgeId || tr.edge === edgeId.split('-').reverse().join('-'));
    if (!t) return '#94a3b8'; // gray
    if (t.congestion_score < 0.3) return '#10b981'; // emerald green
    if (t.congestion_score < 0.6) return '#f59e0b'; // amber
    return '#ef4444'; // red
  };

  const allPoints = [
    ...(fastestRoute?.coordinates || []),
    ...(ecoRoute?.coordinates || [])
  ];

  return (
    <MapContainer center={center} zoom={15} className="h-full w-full rounded-xl overflow-hidden shadow-lg border border-slate-200 cursor-crosshair">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />
      
      {allPoints.length > 0 && <MapFocus points={allPoints} />}
      <MapEventHandler onMapClick={onMapClick} />

      {/* Render roads with traffic colors */}
      {roads?.features?.map((f: any, i: number) => {
        const coords = f.geometry.coordinates.map((c: any) => [c[1], c[0]]);
        const color = getTrafficColor(f.properties.id);
        return (
          <Polyline
            key={`road-${i}`}
            positions={coords}
            pathOptions={{ color, weight: 6, opacity: 0.6 }}
          />
        );
      })}

      {/* Eco Route */}
      {ecoRoute?.coordinates && ecoRoute.coordinates.length > 0 && (
        <Polyline
          positions={ecoRoute.coordinates}
          pathOptions={{ color: '#10b981', weight: 8, opacity: 0.9, dashArray: '10, 10' }}
        />
      )}

      {/* Fastest Route */}
      {fastestRoute?.coordinates && fastestRoute.coordinates.length > 0 && (
        <Polyline
          positions={fastestRoute.coordinates}
          pathOptions={{ color: '#3b82f6', weight: 8, opacity: 0.9 }}
        />
      )}

      {/* Interactive Markers for Start/End */}
      {originPos && (
        <Marker position={originPos}>
          <Popup>Origin</Popup>
        </Marker>
      )}
      {destPos && (
        <Marker position={destPos}>
          <Popup>Destination</Popup>
        </Marker>
      )}

    </MapContainer>
  );
}
