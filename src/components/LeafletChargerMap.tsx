import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { ChargerListing } from '../types/voltshare';

interface LeafletChargerMapProps {
  chargers: ChargerListing[];
  selectedChargerId?: string | null;
  onSelectCharger: (charger: ChargerListing) => void;
  center: [number, number];
  zoom: number;
  userLocation?: [number, number] | null;
  heightClass?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createPinIcon(charger: ChargerListing, isSelected: boolean): L.DivIcon {
  const isAvailable = charger.availabilityStatus === 'available';
  const bg = isSelected ? '#84CC16' : isAvailable ? '#0B192C' : '#64748B';
  const textColor = isSelected ? '#0B192C' : '#FFFFFF';
  const border = isSelected ? '#0B192C' : '#A3E635';
  const scale = isSelected ? 'transform: scale(1.12);' : '';

  const html = `
    <div style="display:flex;align-items:center;gap:4px;padding:4px 9px;border-radius:10px;background:${bg};color:${textColor};border:2px solid ${border};font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:600;box-shadow:0 6px 16px rgba(11,25,44,0.28);white-space:nowrap;${scale}">
      <span style="color:${isSelected ? '#0B192C' : '#A3E635'};">⚡</span>
      <span>₹${charger.pricePerHourInr}</span>
    </div>
  `;

  return L.divIcon({
    className: 'voltshare-custom-pin',
    html,
    iconSize: [72, 30],
    iconAnchor: [36, 15],
  });
}

export function LeafletChargerMap({
  chargers,
  selectedChargerId,
  onSelectCharger,
  center,
  zoom,
  userLocation,
  heightClass = 'h-[420px] lg:h-[620px]',
}: LeafletChargerMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView(center, zoom, { animate: true });
  }, [center[0], center[1], zoom]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;

    layer.clearLayers();

    chargers.forEach((charger) => {
      const isSelected = charger.id === selectedChargerId;
      const marker = L.marker([charger.lat, charger.lng], {
        icon: createPinIcon(charger, isSelected),
        zIndexOffset: isSelected ? 500 : 100,
      });

      const statusText =
        charger.availabilityStatus === 'available'
          ? 'Available'
          : charger.availabilityStatus === 'busy'
          ? 'In Use'
          : 'Offline';

      const popupContent = `
        <div style="padding:12px 14px;font-family:'DM Sans',sans-serif;color:#0B192C;">
          <div style="font-size:11px;color:#4D7C0F;font-weight:600;margin-bottom:3px;">
            ${escapeHtml(charger.area)} · ${escapeHtml(charger.city)} · ${escapeHtml(statusText)}
          </div>
          <div style="font-size:14px;font-weight:700;line-height:1.25;margin-bottom:6px;">
            ${escapeHtml(charger.title)}
          </div>
          <div style="font-size:12px;color:#475569;margin-bottom:8px;">
            ${charger.powerKw} kW · ₹${charger.pricePerHourInr}/hr · ${escapeHtml(charger.connectorTypes[0])}
          </div>
          <div style="font-size:11px;color:#0B192C;font-weight:600;">
            Click pin to view &amp; book
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);
      marker.on('click', () => {
        onSelectCharger(charger);
      });

      if (isSelected) {
        marker.addTo(layer).openPopup();
      } else {
        marker.addTo(layer);
      }
    });
  }, [chargers, selectedChargerId, onSelectCharger]);

  useEffect(() => {
    const userLayer = userLayerRef.current;
    if (!userLayer) return;
    userLayer.clearLayers();

    if (userLocation) {
      L.circleMarker(userLocation, {
        radius: 8,
        fillColor: '#2563EB',
        color: '#FFFFFF',
        weight: 2.5,
        fillOpacity: 0.95,
      })
        .bindPopup('Your Current Location')
        .addTo(userLayer);
    }
  }, [userLocation]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-100`}
      aria-label="Interactive OpenStreetMap of VoltShare two-wheeler EV charging points"
    />
  );
}
