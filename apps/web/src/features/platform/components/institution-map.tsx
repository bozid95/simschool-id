import 'leaflet/dist/leaflet.css';

import type { LatLngBoundsExpression } from 'leaflet';
import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { Link } from 'react-router';

import { getInstitutionOption } from '@/lib/institution';
import {
  INDONESIA_CENTER,
  INDONESIA_ZOOM,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  schoolMarkerIcon,
} from '@/lib/map-icons';

import { schoolWebsiteHref, type PublicInstitutionSchoolItem } from '../institution-api';

export interface MappedInstitutionSchool extends PublicInstitutionSchoolItem {
  latitude: number;
  longitude: number;
}

function FitBounds({ schools }: { schools: MappedInstitutionSchool[] }) {
  const map = useMap();
  useEffect(() => {
    if (schools.length === 0) return;
    if (schools.length === 1) {
      map.setView([schools[0].latitude, schools[0].longitude], 13);
      return;
    }
    const bounds: LatLngBoundsExpression = schools.map((s) => [s.latitude, s.longitude]);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13 });
  }, [map, schools]);
  return null;
}

export default function InstitutionMap({
  schools,
  primaryColor,
}: {
  schools: MappedInstitutionSchool[];
  primaryColor: string;
}) {
  return (
    <div className="isolate h-[380px] overflow-hidden rounded-xl border border-slate-200 shadow-2xs sm:h-[440px]">
      <MapContainer
        center={INDONESIA_CENTER}
        zoom={INDONESIA_ZOOM}
        scrollWheelZoom
        touchZoom
        doubleClickZoom
        className="size-full"
      >
        <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
        <FitBounds schools={schools} />
        {schools.map((school) => {
          const opt = getInstitutionOption(school.institutionType);
          const web = schoolWebsiteHref(school);
          const color = school.primaryColor || primaryColor;
          return (
            <Marker
              key={school.id}
              position={[school.latitude, school.longitude]}
              icon={schoolMarkerIcon(color)}
              title={school.name}
              alt={school.name}
            >
              <Popup>
                <div className="flex min-w-44 flex-col gap-1 text-xs">
                  <div className="font-semibold text-slate-900">{school.name}</div>
                  <div className="text-slate-600">{opt.label}</div>
                  {school.address && <div className="text-slate-500">{school.address}</div>}
                  {web &&
                    (web.external ? (
                      <a
                        href={web.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 font-semibold text-blue-700 hover:underline"
                      >
                        Kunjungi Website →
                      </a>
                    ) : (
                      <Link
                        to={web.href}
                        className="mt-1 font-semibold text-blue-700 hover:underline"
                      >
                        Kunjungi Website →
                      </Link>
                    ))}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
