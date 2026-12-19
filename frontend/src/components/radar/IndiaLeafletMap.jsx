import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const INDIA_CENTER = [21.7679, 78.8718];
const INDIA_DEFAULT_ZOOM = 5;

const STREET_TILE_CONFIG = {
  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; OpenStreetMap contributors',
  maxZoom: 19,
};

function getRiskColor(riskLevel) {
  if (riskLevel === 'High Surge') return '#ef4444';
  if (riskLevel === 'Elevated') return '#f59e0b';
  if (riskLevel === 'Watch') return '#06b6d4';
  return '#64748b';
}

function getPinColor(source) {
  if (source === 'user_report') return '#2563eb';
  if (source === 'community_ping') return '#16a34a';
  return '#dc2626';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function IndiaLeafletMap({
  cities = [],
  pins = [],
  selectedCity = null,
  searchedPlace = null,
  focusedPin = null,
  userLocation = null,
  radiusKm = 25,
  focusTrigger = 0,
  onSelectCity,
  onMapClickLocation,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const cityLayerRef = useRef(null);
  const pinLayerRef = useRef(null);
  const userLayerRef = useRef(null);
  const pinMarkersRef = useRef(new Map());

  const [mapStyle, setMapStyle] = useState('street');
  const [zoomLevel, setZoomLevel] = useState(INDIA_DEFAULT_ZOOM);
  const [dropPinMode, setDropPinMode] = useState(false);

  const dropPinModeRef = useRef(false);
  dropPinModeRef.current = dropPinMode;

  const onMapClickRef = useRef(onMapClickLocation);
  onMapClickRef.current = onMapClickLocation;

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: INDIA_CENTER,
      zoom: INDIA_DEFAULT_ZOOM,
      minZoom: 4,
      maxZoom: 18,
      scrollWheelZoom: true,
      zoomControl: true,
    });

    const initialTiles = L.tileLayer(STREET_TILE_CONFIG.url, {
      attribution: STREET_TILE_CONFIG.attribution,
      maxZoom: STREET_TILE_CONFIG.maxZoom,
    }).addTo(map);

    tileLayerRef.current = initialTiles;
    cityLayerRef.current = L.layerGroup().addTo(map);
    pinLayerRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);

    map.on('zoomend', () => {
      setZoomLevel(map.getZoom());
    });

    map.on('click', (e) => {
      if (dropPinModeRef.current && onMapClickRef.current) {
        onMapClickRef.current({ lat: e.latlng.lat, lng: e.latlng.lng });
        setDropPinMode(false);
      }
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Toggle Dark Radar theme cleanly on the tile pane (keeps pins & popups bright and crisp)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const container = map.getContainer();
    if (!container) return;
    if (mapStyle === 'dark') {
      container.classList.add('leaflet-dark-radar');
    } else {
      container.classList.remove('leaflet-dark-radar');
    }
  }, [mapStyle]);

  // Render city-level heat markers (especially prominent at national/state zoom)
  useEffect(() => {
    const layer = cityLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    cities.forEach((c) => {
      const color = getRiskColor(c.riskLevel);
      const isSelected = selectedCity?.city === c.city;
      const radius = zoomLevel >= 11 ? 7 : c.totalSignals > 0 ? Math.min(18, 9 + c.totalSignals * 1.5) : 6;

      const circle = L.circleMarker([c.lat, c.lng], {
        radius: isSelected ? radius + 3 : radius,
        fillColor: color,
        color: isSelected ? '#0f172a' : '#ffffff',
        weight: isSelected ? 3 : 2,
        opacity: 0.95,
        fillOpacity: zoomLevel >= 11 ? 0.35 : 0.72,
      });

      circle.bindTooltip(
        `<div style="font-family:system-ui,sans-serif;font-size:12px;">
          <strong>${escapeHtml(c.city)}</strong> (${escapeHtml(c.riskLevel)})<br/>
          Top: <span style="color:#b45309;font-weight:600;">${escapeHtml(c.topScam)}</span><br/>
          ${c.totalSignals} signals • Click to zoom in
        </div>`,
        { direction: 'top', offset: [0, -6] }
      );

      circle.on('click', () => {
        if (onSelectCity) onSelectCity(c.city);
        if (mapRef.current) {
          mapRef.current.flyTo([c.lat, c.lng], 12, { duration: 0.9 });
        }
      });

      circle.addTo(layer);
    });
  }, [cities, selectedCity?.city, zoomLevel, onSelectCity]);

  // Render neighborhood / street-level incident pins
  useEffect(() => {
    const layer = pinLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    pinMarkersRef.current.clear();

    pins.forEach((p) => {
      const color = getPinColor(p.source);
      const iconHtml = `
        <div style="
          width: 26px;
          height: 26px;
          border-radius: 50% 50% 50% 0;
          background: ${color};
          transform: rotate(-45deg);
          border: 2.5px solid #ffffff;
          box-shadow: 0 3px 10px rgba(0,0,0,0.35);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #ffffff;
            transform: rotate(45deg);
          "></div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'fraudlens-map-pin',
        iconSize: [26, 26],
        iconAnchor: [13, 26],
        popupAnchor: [0, -24],
      });

      const marker = L.marker([p.lat, p.lng], { icon: customIcon });
      const distLine =
        typeof p.distanceKm === 'number'
          ? `<div style="color:#0284c7;font-weight:700;font-size:11.5px;margin-bottom:4px;">📍 ${p.distanceKm} km from your location</div>`
          : '';

      marker.bindPopup(`
        <div style="font-family:system-ui,sans-serif;max-width:250px;line-height:1.45;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;">
            <span style="font-size:10.5px;font-weight:700;text-transform:uppercase;color:${color};">
              ${escapeHtml(p.sourceLabel || 'Scam Alert')}
            </span>
            <span style="font-size:11px;color:#64748b;font-weight:600;">${p.count > 1 ? `${p.count} reports` : 'Live'}</span>
          </div>
          <div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:2px;">
            ${escapeHtml(p.locality)}
          </div>
          <div style="font-size:11.5px;color:#64748b;margin-bottom:6px;">
            ${escapeHtml(p.city)}, ${escapeHtml(p.state)} • ${escapeHtml(p.platform)}
          </div>
          ${distLine}
          <div style="display:inline-block;padding:2px 8px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:11.5px;font-weight:700;margin-bottom:6px;">
            ${escapeHtml(p.category)}
          </div>
          <p style="margin:0 0 6px;font-size:12px;color:#334155;">${escapeHtml(p.summary)}</p>
          <div style="font-size:11px;color:#15803d;background:#f0fdf4;padding:6px 8px;border-radius:6px;border:1px solid #bbf7d0;">
            <strong>Tip:</strong> ${escapeHtml(p.safetyTip)}
          </div>
        </div>
      `);

      marker.addTo(layer);
      pinMarkersRef.current.set(p.id, marker);
    });
  }, [pins]);

  // Fly to a specific incident pin and open its popup when clicked from the Nearby Alerts list
  useEffect(() => {
    if (!focusedPin || !mapRef.current) return;
    const map = mapRef.current;
    map.flyTo([focusedPin.lat, focusedPin.lng], 14, { duration: 0.85 });
    const marker = pinMarkersRef.current.get(focusedPin.id);
    if (marker) {
      setTimeout(() => {
        try {
          marker.openPopup();
        } catch {
          // Ignore if map unmounted
        }
      }, 450);
    }
  }, [focusedPin]);

  // Render User Live GPS Dot or Searched Place Focus Pin + Radius Ring
  useEffect(() => {
    const layer = userLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;
    layer.clearLayers();

    const activeFocus = userLocation
      ? { lat: userLocation.lat, lng: userLocation.lng, label: '📍 Your Live Location', color: '#0284c7', isGps: true }
      : searchedPlace
        ? { lat: searchedPlace.lat, lng: searchedPlace.lng, label: `🔎 ${searchedPlace.name}${searchedPlace.state ? `, ${searchedPlace.state}` : ''}`, color: '#7c3aed', isGps: false }
        : null;

    if (!activeFocus) return;

    // Translucent radius circle
    L.circle([activeFocus.lat, activeFocus.lng], {
      radius: radiusKm * 1000,
      color: activeFocus.color,
      weight: 1.5,
      fillColor: activeFocus.color,
      fillOpacity: 0.11,
      dashArray: '6 6',
    }).addTo(layer);

    // Focus dot
    const focusIcon = L.divIcon({
      html: `<div style="
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: ${activeFocus.color};
        border: 3px solid #ffffff;
        box-shadow: 0 0 0 6px ${activeFocus.isGps ? 'rgba(2, 132, 199, 0.28)' : 'rgba(124, 58, 237, 0.28)'};
      "></div>`,
      className: 'fraudlens-gps-dot',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    L.marker([activeFocus.lat, activeFocus.lng], { icon: focusIcon })
      .bindPopup(
        `<div style="font-family:system-ui,sans-serif;font-size:12.5px;">
          <strong>${escapeHtml(activeFocus.label)}</strong><br/>
          Showing alerts within <strong>${radiusKm} km</strong>
        </div>`
      )
      .addTo(layer);

    const targetZoom = radiusKm <= 10 ? 13 : radiusKm <= 25 ? 12 : 11;
    map.flyTo([activeFocus.lat, activeFocus.lng], targetZoom, { duration: 0.95 });
  }, [userLocation, searchedPlace, radiusKm]);

  // Fly to selected city when explicitly triggered (e.g. clicking leaderboard/search)
  useEffect(() => {
    if (!focusTrigger || !selectedCity || !mapRef.current) return;
    mapRef.current.flyTo([selectedCity.lat, selectedCity.lng], 12, { duration: 0.9 });
  }, [focusTrigger]);

  const handleResetIndia = () => {
    if (mapRef.current) {
      mapRef.current.flyTo(INDIA_CENTER, INDIA_DEFAULT_ZOOM, { duration: 0.8 });
    }
  };

  return (
    <div
      style={{
        background: '#0f172a',
        borderRadius: 16,
        overflow: 'hidden',
        border: '1px solid #cbd5e1',
        boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
      }}
    >
      {/* Map Top Controls Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          padding: '10px 14px',
          background: '#0f172a',
          color: '#f8fafc',
          borderBottom: '1px solid rgba(148, 163, 184, 0.2)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#38bdf8' }}>
            ● LIVE INTERACTIVE STREET MAP
          </span>
          <span style={{ fontSize: 11.5, color: '#94a3b8' }}>
            Scroll to zoom • Drag to pan • Click any pin
          </span>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setMapStyle(mapStyle === 'street' ? 'dark' : 'street')}
            style={{
              padding: '5px 10px',
              borderRadius: 7,
              border: '1px solid rgba(148,163,184,0.35)',
              background: 'rgba(255,255,255,0.08)',
              color: '#f8fafc',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {mapStyle === 'street' ? '🌙 Dark Radar' : '🗺️ Street Map'}
          </button>

          <button
            type="button"
            onClick={() => setDropPinMode((v) => !v)}
            style={{
              padding: '5px 10px',
              borderRadius: 7,
              border: dropPinMode ? '1px solid #22c55e' : '1px solid rgba(148,163,184,0.35)',
              background: dropPinMode ? '#16a34a' : 'rgba(255,255,255,0.08)',
              color: '#ffffff',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
            title="Click anywhere on the map to report a scam sighting at that area"
          >
            {dropPinMode ? '✓ Click Map to Drop Pin...' : '📌 Pin an Area'}
          </button>

          <button
            type="button"
            onClick={handleResetIndia}
            style={{
              padding: '5px 10px',
              borderRadius: 7,
              border: '1px solid rgba(148,163,184,0.35)',
              background: 'rgba(255,255,255,0.08)',
              color: '#f8fafc',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            🇮🇳 All India
          </button>
        </div>
      </div>

      {/* Drop-pin helper banner */}
      {dropPinMode && (
        <div
          style={{
            padding: '8px 14px',
            background: '#166534',
            color: '#f0fdf4',
            fontSize: 12.5,
            fontWeight: 600,
          }}
        >
          Click anywhere on the map (e.g., a neighborhood or road in Pune) to drop an anonymous scam sighting there. Exact coordinates are automatically privacy-jittered (~250m).
        </div>
      )}

      {/* Leaflet Map Canvas */}
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: 520,
          cursor: dropPinMode ? 'crosshair' : 'grab',
          zIndex: 1,
        }}
      />

      {/* Legend Footer */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          padding: '8px 14px',
          background: '#f8fafc',
          borderTop: '1px solid #e2e8f0',
          fontSize: 11.5,
          color: '#475569',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <span>
            <strong style={{ color: '#dc2626' }}>●</strong> Neighborhood Alert Cluster
          </span>
          <span>
            <strong style={{ color: '#2563eb' }}>●</strong> Verified User Report
          </span>
          <span>
            <strong style={{ color: '#16a34a' }}>●</strong> Live Community Sighting
          </span>
          <span>
            <strong style={{ color: '#0284c7' }}>●</strong> Your GPS Location
          </span>
        </div>
        <span style={{ color: '#64748b' }}>
          Zoom: {zoomLevel}x • Privacy-safe neighborhood precision (~250m)
        </span>
      </div>
    </div>
  );
}
