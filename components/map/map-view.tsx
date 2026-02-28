'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { AnganwadiCenter } from '@/lib/types';

interface MapComponentProps {
  centers: AnganwadiCenter[];
  onCenterSelect: (center: AnganwadiCenter) => void;
}

export default function MapComponent({ centers, onCenterSelect }: MapComponentProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    // Initialize map only once
    if (mapRef.current) return;

    const container = document.getElementById('map');
    if (!container) return;

    // Create map centered on India
    const map = L.map('map', {
      center: [20, 78],
      zoom: 5,
      zoomControl: true,
    });

    // Add OpenStreetMap tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      // Clean up markers
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current = [];
    };
  }, []);

  // Update markers when centers change
  useEffect(() => {
    if (!mapRef.current) return;

    // Remove old markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add new markers
    centers.forEach(center => {
      if (center.latitude && center.longitude) {
        const icon = L.icon({
          iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDMyIDMyIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxMiIgZmlsbD0iIzIyYzU1ZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiLz48L3N2Zz4=',
          iconSize: [32, 32],
          iconAnchor: [16, 32],
          popupAnchor: [0, -32],
        });

        const marker = L.marker([center.latitude, center.longitude], { icon })
          .addTo(mapRef.current!)
          .bindPopup(`
            <div class="space-y-2 text-sm">
              <p class="font-medium">${center.centerName}</p>
              <p class="text-xs text-gray-600">${center.village}, ${center.district}</p>
              <p class="text-xs text-gray-600">${center.contactPerson}</p>
            </div>
          `);

        marker.on('click', () => {
          onCenterSelect(center);
        });

        markersRef.current.push(marker);
      }
    });

    // Fit bounds to show all markers
    if (markersRef.current.length > 0) {
      const group = new L.FeatureGroup(markersRef.current);
      mapRef.current.fitBounds(group.getBounds().pad(0.1));
    }
  }, [centers, onCenterSelect]);

  return (
    <div
      id="map"
      className="h-96 w-full rounded-lg border border-border bg-secondary/10 md:h-[500px]"
    />
  );
}
