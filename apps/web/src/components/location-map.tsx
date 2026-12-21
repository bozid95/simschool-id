import 'leaflet/dist/leaflet.css';

import { type ReactNode, useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';

import {
  INDONESIA_CENTER,
  INDONESIA_ZOOM,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  schoolMarkerIcon,
} from '@/lib/map-icons';
import { cn } from '@/lib/utils';

export type LatLng = { latitude: number; longitude: number };

function AutoResize() {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(el);
    return () => observer.disconnect();
  }, [map]);
  return null;
}

function ClickToPick({ onPick }: { onPick: (point: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onPick({
        latitude: Number(e.latlng.lat.toFixed(6)),
        longitude: Number(e.latlng.lng.toFixed(6)),
      });
    },
  });
  return null;
}

function Recenter({ value }: { value: LatLng | null }) {
  const map = useMap();
  useEffect(() => {
    if (value) map.setView([value.latitude, value.longitude], Math.max(map.getZoom(), 13));
  }, [map, value]);
  return null;
}

export function LocationPicker({
  value,
  onChange,
  disabled = false,
  className,
}: {
  value: LatLng | null;
  onChange: (point: LatLng) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('isolate h-56 overflow-hidden rounded-md border', className)}>
      <MapContainer
        center={value ? [value.latitude, value.longitude] : INDONESIA_CENTER}
        zoom={value ? 15 : INDONESIA_ZOOM}
        scrollWheelZoom
        touchZoom
        doubleClickZoom
        className={cn('size-full', !disabled && 'cursor-crosshair')}
      >
        <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
        <AutoResize />
        {!disabled && <ClickToPick onPick={onChange} />}
        <Recenter value={value} />
        {value && (
          <Marker
            position={[value.latitude, value.longitude]}
            icon={schoolMarkerIcon('var(--primary, #2563eb)')}
          />
        )}
      </MapContainer>
    </div>
  );
}

export function SchoolLocationMap({
  point,
  title,
  className,
  actions,
}: {
  point: LatLng;
  title: string;
  className?: string;
  actions?: ReactNode;
}) {
  return (
    <div className={cn('relative isolate h-80 overflow-hidden rounded-xl border', className)}>
      <MapContainer
        center={[point.latitude, point.longitude]}
        zoom={16}
        scrollWheelZoom
        touchZoom
        doubleClickZoom
        className="size-full"
      >
        <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
        <AutoResize />
        <Marker
          position={[point.latitude, point.longitude]}
          icon={schoolMarkerIcon('var(--primary, #2563eb)')}
          title={title}
          alt={title}
        />
      </MapContainer>
      {actions && (
        <div className="absolute bottom-8 left-3 z-1000 flex flex-wrap gap-2 sm:top-3 sm:right-3 sm:bottom-auto sm:left-auto sm:justify-end">
          {actions}
        </div>
      )}
    </div>
  );
}
