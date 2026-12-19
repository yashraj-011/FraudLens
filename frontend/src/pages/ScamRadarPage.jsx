import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import IndiaLeafletMap from '../components/radar/IndiaLeafletMap';
import { radarApi } from '../services/api';

const REGIONS = ['All', 'North', 'West', 'South', 'East', 'Central', 'North-East'];
const CATEGORIES = [
  'All',
  'Digital Arrest / KYC',
  'UPI or Payment Fraud',
  'Investment Scam',
  'Job Scam',
  'Phishing or Malicious Link',
  'Online Shopping Fraud',
  'Sextortion or Online Blackmail',
  'Identity Theft',
];

const RANGES = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: 'all', label: 'All time' },
];

const RADIUS_OPTIONS = [5, 15, 30, 50];

function getRiskColors(riskLevel) {
  if (riskLevel === 'High Surge') {
    return {
      pin: '#ef4444',
      bg: '#fef2f2',
      text: '#b91c1c',
      border: '#fecaca',
    };
  }
  if (riskLevel === 'Elevated') {
    return {
      pin: '#f59e0b',
      bg: '#fffbeb',
      text: '#b45309',
      border: '#fde68a',
    };
  }
  if (riskLevel === 'Watch') {
    return {
      pin: '#06b6d4',
      bg: '#ecfeff',
      text: '#0e7490',
      border: '#a5f3fc',
    };
  }
  return {
    pin: '#64748b',
    bg: '#f1f5f9',
    text: '#475569',
    border: '#cbd5e1',
  };
}

function downloadCityAlertCard(cityData, rangeLabel) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, '#071426');
  grad.addColorStop(1, '#0f294a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  const colors = getRiskColors(cityData.riskLevel);
  ctx.fillStyle = colors.pin;
  ctx.fillRect(0, 0, 1080, 16);

  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.beginPath();
  ctx.roundRect(72, 68, 380, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('FRAUDLENS INDIA SCAM RADAR', 100, 105);

  ctx.fillStyle = colors.pin;
  ctx.beginPath();
  ctx.roundRect(72, 160, 260, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(`● ${cityData.riskLevel.toUpperCase()}`, 102, 194);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 72px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Beware, ${cityData.city}!`, 72, 305);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 30px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${cityData.state} • ${cityData.region} India • ${rangeLabel}`, 72, 358);

  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(72, 410, 936, 220, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('TOP ACTIVE SCAM RIGHT NOW', 112, 468);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 48px system-ui, -apple-system, sans-serif';
  ctx.fillText(cityData.topScam, 112, 536);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 26px system-ui, -apple-system, sans-serif';
  const topPlatform = cityData.topPlatforms?.[0]?.name || 'WhatsApp / Calls';
  ctx.fillText(
    `${cityData.totalSignals} live signals tracked  •  Primary channel: ${topPlatform}`,
    112,
    592
  );

  ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
  ctx.beginPath();
  ctx.roundRect(72, 670, 936, 210, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#34d399';
  ctx.font = '700 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('HOW TO STAY SAFE', 112, 722);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '500 28px system-ui, -apple-system, sans-serif';
  const words = (cityData.safetyTip || '').split(' ');
  let line = '';
  let yPos = 772;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 856) {
      ctx.fillText(line, 112, yPos);
      line = w;
      yPos += 40;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 112, yPos);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('Emergency Helpline: Dial 1930  |  cybercrime.gov.in', 72, 956);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Check live alerts: fraud-lens-sand.vercel.app/radar?city=${encodeURIComponent(cityData.city)}`, 72, 1004);

  const link = document.createElement('a');
  link.download = `FraudLens-${cityData.city.replace(/\s+/g, '-')}-Scam-Alert.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export default function ScamRadarPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [category, setCategory] = useState('All');
  const [range, setRange] = useState('30d');
  const [region, setRegion] = useState('All');
  const [citySearch, setCitySearch] = useState('');
  const [selectedCityName, setSelectedCityName] = useState(() => searchParams.get('city') || '');
  const [focusTrigger, setFocusTrigger] = useState(0);

  // Live GPS & Searched Place state
  const [userLocation, setUserLocation] = useState(null);
  const [searchedPlace, setSearchedPlace] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [focusedPin, setFocusedPin] = useState(null);
  const [radiusKm, setRadiusKm] = useState(25);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [nearbyData, setNearbyData] = useState(null);

  const [radarData, setRadarData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Quick-ping state
  const [pingCategory, setPingCategory] = useState('');
  const [pingLocality, setPingLocality] = useState('');
  const [droppedCoords, setDroppedCoords] = useState(null);
  const [pingSubmitting, setPingSubmitting] = useState(false);
  const [pingSuccess, setPingSuccess] = useState('');
  const [copiedCity, setCopiedCity] = useState(false);

  const fetchRadar = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await radarApi.getSummary({ category, range, region });
      if (res.data?.success) {
        setRadarData(res.data.data);
      }
    } catch (err) {
      console.error('Radar fetch error:', err);
      setError('Could not load live scam radar data. Please try refreshing.');
    } finally {
      setLoading(false);
    }
  }, [category, range, region]);

  const fetchNearby = useCallback(async () => {
    try {
      const activeCoords = userLocation || searchedPlace;
      const params = activeCoords
        ? { lat: activeCoords.lat, lng: activeCoords.lng, radiusKm, category }
        : { category };
      const res = await radarApi.getNearby(params);
      if (res.data?.success) {
        setNearbyData(res.data.data);
        if (userLocation && res.data.data?.nearestCity?.city) {
          setSelectedCityName(res.data.data.nearestCity.city);
        }
      }
    } catch (err) {
      console.error('Nearby pins fetch error:', err);
    }
  }, [userLocation, searchedPlace, radiusKm, category]);

  useEffect(() => {
    fetchRadar();
  }, [fetchRadar]);

  useEffect(() => {
    fetchNearby();
  }, [fetchNearby]);

  const cities = radarData?.cities || [];
  const national = radarData?.national || null;
  const allPins = nearbyData?.pins || [];

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.topScam.toLowerCase().includes(q)
    );
  }, [cities, citySearch]);

  const selectedCity = useMemo(() => {
    if (!cities.length || !selectedCityName) return null;
    return cities.find((c) => c.city.toLowerCase() === selectedCityName.toLowerCase()) || null;
  }, [cities, selectedCityName]);

  useEffect(() => {
    if (selectedCity && !pingCategory) {
      setPingCategory(selectedCity.topScam);
    }
  }, [selectedCity?.city]);

  // If URL had ?city=Pune on first load, smoothly zoom into it once cities load
  useEffect(() => {
    if (searchParams.get('city') && cities.length > 0 && focusTrigger === 0) {
      setFocusTrigger(1);
    }
  }, [cities.length]);

  const handleSelectCity = useCallback(
    (cityName, shouldZoom = true) => {
      setSelectedCityName(cityName);
      setSearchedPlace(null);
      setSearchError('');
      setPingSuccess('');
      setCopiedCity(false);
      setDroppedCoords(null);
      const cityObj = cities.find((c) => c.city === cityName);
      if (cityObj) setPingCategory(cityObj.topScam);
      setSearchParams({ city: cityName }, { replace: true });
      if (shouldZoom) {
        setFocusTrigger((n) => n + 1);
      }
    },
    [cities, setSearchParams]
  );

  const handlePlaceSearch = async (e) => {
    if (e) e.preventDefault();
    const q = citySearch.trim();
    if (q.length < 2) {
      setSearchError('Enter a city, town, or area name (e.g. Jalgaon, Pune, Kothrud).');
      return;
    }
    setSearchError('');
    setSearchingPlace(true);

    // 1. Check if it directly matches one of our 24 major Indian hubs
    const directHub = cities.find((c) => c.city.toLowerCase() === q.toLowerCase());
    if (directHub) {
      setUserLocation(null);
      handleSelectCity(directHub.city, true);
      setSearchingPlace(false);
      return;
    }

    // 2. Otherwise geocode any city, town, village, or neighborhood in India
    try {
      const res = await radarApi.geocodePlace(q);
      const matches = res.data?.data || [];
      if (matches.length === 0) {
        setSearchResults([]);
        setSearchError(`Could not find "${q}" in India. Try checking the spelling or adding the state name (e.g. "${q}, Maharashtra").`);
        return;
      }
      setSearchResults(matches.length > 1 ? matches : []);
      const best = matches[0];
      setUserLocation(null);
      setSelectedCityName('');
      setSearchedPlace(best);
      setPingLocality(best.name);
      setSearchParams({ city: best.name }, { replace: true });
    } catch {
      setSearchError('Location search failed right now. Please try again in a moment.');
    } finally {
      setSearchingPlace(false);
    }
  };

  const handlePickSearchResult = (place) => {
    setUserLocation(null);
    setSelectedCityName('');
    setSearchedPlace(place);
    setCitySearch(place.name);
    setPingLocality(place.name);
    setSearchResults([]);
    setSearchParams({ city: place.name }, { replace: true });
  };

  const handleFocusPinCard = (pin) => {
    setFocusedPin({ id: pin.id, lat: pin.lat, lng: pin.lng, ts: Date.now() });
    const mapEl = document.getElementById('india-radar-map-anchor');
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setLocationError('Your browser does not support GPS location. Select your city from the list instead.');
      return;
    }
    setLocating(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === 1) {
          setLocationError('Location permission denied. Please allow location access in your browser or search for your city.');
        } else {
          setLocationError('Could not detect your GPS location right now. You can still zoom into your city manually.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleClearLocation = () => {
    setUserLocation(null);
    setLocationError('');
  };

  const handleMapClickLocation = useCallback((coords) => {
    setDroppedCoords(coords);
    setPingSuccess('');
  }, []);

  const handleQuickPing = async () => {
    if (!selectedCity && !userLocation && !droppedCoords && !searchedPlace) return;
    if (pingSubmitting) return;
    setPingSubmitting(true);
    setPingSuccess('');
    try {
      const chosenCat = pingCategory || selectedCity?.topScam || 'UPI or Payment Fraud';
      const coordsToUse = droppedCoords || userLocation || searchedPlace || null;
      const res = await radarApi.pingCity({
        city: selectedCity?.city || '',
        fraud_category: chosenCat,
        platform: selectedCity?.topPlatforms?.[0]?.name || 'WhatsApp',
        lat: coordsToUse?.lat,
        lng: coordsToUse?.lng,
        locality:
          pingLocality.trim() ||
          (droppedCoords
            ? 'Pinned Map Area'
            : searchedPlace
              ? searchedPlace.name
              : userLocation
                ? 'Near My Location'
                : `${selectedCity?.city || 'Local'} area`),
      });
      const loggedArea = pingLocality.trim() || searchedPlace?.name || res.data?.data?.city || selectedCity?.city || 'your area';
      setPingSuccess(`Logged +1 ${chosenCat} sighting on the map in ${loggedArea}!`);
      setPingLocality('');
      setDroppedCoords(null);
      await Promise.all([fetchRadar(), fetchNearby()]);
    } catch (err) {
      const msg = err?.response?.data?.error || 'Could not record your sighting right now. Please try again.';
      setPingSuccess(msg);
    } finally {
      setPingSubmitting(false);
    }
  };

  const buildShareText = (cityObj) => {
    const shareUrl = `${window.location.origin}/radar?city=${encodeURIComponent(cityObj.city)}`;
    return (
      `⚠️ Cyber Fraud Alert for ${cityObj.city} (${cityObj.state})\n\n` +
      `🔥 Top active scam right now: ${cityObj.topScam}\n` +
      `📊 Risk Level: ${cityObj.riskLevel} (${cityObj.totalSignals} live signals)\n` +
      `🛡️ Stay Safe: ${cityObj.safetyTip}\n\n` +
      `Zoom into your neighborhood on FraudLens Live Scam Radar:\n${shareUrl}\n\n` +
      `Emergency Cyber Helpline: Dial 1930`
    );
  };

  const handleWhatsAppShare = () => {
    if (!selectedCity) return;
    const text = buildShareText(selectedCity);
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyAlert = async () => {
    if (!selectedCity) return;
    try {
      await navigator.clipboard.writeText(buildShareText(selectedCity));
      setCopiedCity(true);
      setTimeout(() => setCopiedCity(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const rangeLabel = RANGES.find((r) => r.value === range)?.label || 'Last 30 days';

  // Local pins to display in the Nearby / Area list
  const areaPins = useMemo(() => {
    if (userLocation || searchedPlace) return allPins;
    if (selectedCity) {
      return allPins.filter((p) => p.city.toLowerCase() === selectedCity.city.toLowerCase());
    }
    return allPins.slice(0, 12);
  }, [allPins, userLocation, searchedPlace, selectedCity]);

  return (
    <>
      <PageHeader
        eyebrow="Live Street-Level All-India Map"
        title="India Live Scam Radar"
        description="Zoom into any Indian city or neighborhood like Google Maps, locate scams near your live GPS position, and warn your local community."
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button
              variant={userLocation ? 'secondary' : 'primary'}
              onClick={handleLocateMe}
              disabled={locating}
            >
              {locating ? 'Locating GPS...' : userLocation ? '📍 Refresh My Location' : '📍 Use My Live Location'}
            </Button>
            <Button
              variant="secondary"
              icon="plus"
              onClick={() => navigate(selectedCity ? `/report?city=${encodeURIComponent(selectedCity.city)}` : '/report')}
            >
              {selectedCity ? `Report in ${selectedCity.city}` : 'Report an Incident'}
            </Button>
          </div>
        }
      />

      {/* Live GPS Active Banner */}
      {userLocation && (
        <div
          style={{
            marginBottom: 16,
            padding: '12px 16px',
            borderRadius: 12,
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            fontSize: 13.5,
            color: '#1e3a8a',
          }}
        >
          <div>
            <strong>📍 Live Location Active</strong>
            {nearbyData?.nearestCity && (
              <span>
                {' '}— Nearest hub: <strong>{nearbyData.nearestCity.city}</strong> ({nearbyData.nearestCity.distanceKm} km)
              </span>
            )}
            {' '}• Found <strong>{allPins.length}</strong> scam alert{allPins.length === 1 ? '' : 's'} within{' '}
            <strong>{radiusKm} km</strong>.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, fontWeight: 600 }}>Radius:</span>
            {RADIUS_OPTIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRadiusKm(r)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  border: radiusKm === r ? '1px solid #0284c7' : '1px solid #93c5fd',
                  background: radiusKm === r ? '#0284c7' : '#ffffff',
                  color: radiusKm === r ? '#ffffff' : '#1e3a8a',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {r} km
              </button>
            ))}
            <button
              type="button"
              onClick={handleClearLocation}
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#475569',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Clear GPS
            </button>
          </div>
        </div>
      )}

      {locationError && (
        <div
          style={{
            marginBottom: 16,
            padding: '10px 14px',
            borderRadius: 10,
            background: '#fffbeb',
            border: '1px solid #fde68a',
            color: '#92400e',
            fontSize: 13,
          }}
        >
          {locationError}
        </div>
      )}

      {/* National KPI Summary Strip */}
      {national && (
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))',
            gap: 14,
            marginBottom: 18,
          }}
        >
          <article
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 14,
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Live All-India Signals</span>
            <strong style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', lineHeight: 1.1 }}>
              {national.totalSignals}
            </strong>
            <span style={{ fontSize: 12, color: '#475569' }}>
              Across {national.activeCitiesCount} active of {national.citiesTracked} cities ({rangeLabel})
            </span>
          </article>

          <article
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 14,
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Top Active Scam in India</span>
            <strong style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', lineHeight: 1.25 }}>
              {national.topScamIndia}
            </strong>
            <span style={{ fontSize: 12, color: '#475569' }}>From real submitted reports & sightings</span>
          </article>

          <article
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 14,
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Most Active City</span>
            <strong style={{ fontSize: 22, fontWeight: 800, color: national.topCityIndia === 'None yet' ? '#64748b' : '#dc2626', lineHeight: 1.15 }}>
              {national.topCityIndia}
            </strong>
            <span style={{ fontSize: 12, color: '#475569' }}>
              {national.highSurgeCities} high-surge {national.highSurgeCities === 1 ? 'city' : 'cities'}
            </span>
          </article>

          <article
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 14,
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Live Map Pins</span>
            <strong style={{ fontSize: 28, fontWeight: 800, color: '#0284c7', lineHeight: 1.1 }}>
              {allPins.length}
            </strong>
            <span style={{ fontSize: 12, color: '#475569' }}>
              {national.totalLiveReports} reports • {national.totalLivePings} community sightings
            </span>
          </article>
        </section>
      )}

      {/* Filter Bar */}
      <section
        className="card"
        style={{
          padding: 14,
          marginBottom: 18,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {REGIONS.map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegion(reg)}
              style={{
                padding: '6px 12px',
                borderRadius: 999,
                border: region === reg ? '1px solid #0284c7' : '1px solid #e2e8f0',
                background: region === reg ? '#0284c7' : '#ffffff',
                color: region === reg ? '#ffffff' : '#334155',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {reg === 'All' ? '🇮🇳 All India' : reg}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', position: 'relative' }}>
          <form onSubmit={handlePlaceSearch} style={{ display: 'flex', gap: 6, alignItems: 'center', position: 'relative' }}>
            <input
              type="text"
              value={citySearch}
              onChange={(e) => {
                setCitySearch(e.target.value);
                if (searchError) setSearchError('');
                if (!e.target.value.trim()) setSearchResults([]);
              }}
              placeholder="Search any city/town (e.g. Jalgaon, Pune)..."
              style={{
                padding: '7px 12px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                fontSize: 13,
                minWidth: 230,
              }}
            />
            <button
              type="submit"
              disabled={searchingPlace}
              style={{
                padding: '7px 14px',
                borderRadius: 8,
                border: 'none',
                background: '#0284c7',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 700,
                cursor: searchingPlace ? 'wait' : 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {searchingPlace ? 'Searching...' : 'Search'}
            </button>

            {searchResults.length > 0 && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  marginTop: 6,
                  width: 340,
                  maxWidth: '90vw',
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: 10,
                  boxShadow: '0 12px 28px rgba(15, 23, 42, 0.14)',
                  zIndex: 50,
                  overflow: 'hidden',
                }}
              >
                <div style={{ padding: '7px 12px', fontSize: 11, fontWeight: 700, color: '#64748b', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between' }}>
                  <span>MATCHING LOCATIONS IN INDIA</span>
                  <button
                    type="button"
                    onClick={() => setSearchResults([])}
                    style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 11, fontWeight: 700 }}
                  >
                    ✕
                  </button>
                </div>
                {searchResults.map((place, idx) => (
                  <button
                    key={`${place.lat}-${place.lng}-${idx}`}
                    type="button"
                    onClick={() => handlePickSearchResult(place)}
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      padding: '9px 12px',
                      border: 'none',
                      borderBottom: idx < searchResults.length - 1 ? '1px solid #f1f5f9' : 'none',
                      background: '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>
                      📍 {place.name}, {place.state}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {place.displayName}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </form>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by scam category"
            style={{
              padding: '7px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 13,
              background: '#fff',
            }}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Scam Categories' : cat}
              </option>
            ))}
          </select>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            aria-label="Filter by timeframe"
            style={{
              padding: '7px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 13,
              background: '#fff',
            }}
          >
            {RANGES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {searchError && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 10,
            background: '#fffbeb',
            border: '1px solid #fde68a',
            color: '#92400e',
            marginBottom: 16,
            fontSize: 13,
          }}
        >
          {searchError}
        </div>
      )}

      {searchedPlace && !userLocation && (
        <div
          style={{
            marginBottom: 16,
            padding: '12px 16px',
            borderRadius: 12,
            background: '#f5f3ff',
            border: '1px solid #ddd6fe',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            fontSize: 13.5,
            color: '#4c1d95',
          }}
        >
          <div>
            <strong>🔎 Showing {searchedPlace.name}</strong>
            {searchedPlace.state ? `, ${searchedPlace.state}` : ''} • Found <strong>{allPins.length}</strong> live alert
            {allPins.length === 1 ? '' : 's'} within <strong>{radiusKm} km</strong>.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, fontWeight: 600 }}>Radius:</span>
            {RADIUS_OPTIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRadiusKm(r)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  border: radiusKm === r ? '1px solid #7c3aed' : '1px solid #c4b5fd',
                  background: radiusKm === r ? '#7c3aed' : '#ffffff',
                  color: radiusKm === r ? '#ffffff' : '#4c1d95',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {r} km
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setSearchedPlace(null);
                setCitySearch('');
                setSearchParams({}, { replace: true });
              }}
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#475569',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Clear Search
            </button>
          </div>
        </div>
      )}

      {error && (
        <div
          style={{
            padding: 14,
            borderRadius: 10,
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            marginBottom: 18,
            fontSize: 13.5,
          }}
        >
          {error}
        </div>
      )}

      {/* Interactive Google-Maps-Style Leaflet Map + City Spotlight */}
      <section
        id="india-radar-map-anchor"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.45fr) minmax(320px, 1fr)',
          gap: 20,
          alignItems: 'start',
          marginBottom: 22,
        }}
        className="radar-split-grid"
      >
        {/* Live Zoomable Street Map */}
        <IndiaLeafletMap
          cities={filteredCities}
          pins={allPins}
          selectedCity={selectedCity}
          searchedPlace={searchedPlace}
          focusedPin={focusedPin}
          userLocation={userLocation}
          radiusKm={radiusKm}
          focusTrigger={focusTrigger}
          onSelectCity={(cityName) => handleSelectCity(cityName, false)}
          onMapClickLocation={handleMapClickLocation}
        />

        {/* City Spotlight & Quick Sighting Panel */}
        <div className="card" style={{ padding: 20 }}>
          {loading && !selectedCity ? (
            <p style={{ color: '#64748b' }}>Loading live India scam radar...</p>
          ) : selectedCity ? (
            <>
              {(() => {
                const colors = getRiskColors(selectedCity.riskLevel);
                return (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span
                          style={{
                            padding: '4px 10px',
                            borderRadius: 999,
                            fontSize: 11.5,
                            fontWeight: 700,
                            background: colors.bg,
                            color: colors.text,
                            border: `1px solid ${colors.border}`,
                          }}
                        >
                          ● {selectedCity.riskLevel}
                        </span>
                        <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>
                          {selectedCity.state} • {selectedCity.region} India
                        </span>
                      </div>
                      <h2 style={{ margin: '8px 0 4px', fontSize: 21, color: '#0f172a' }}>
                        {selectedCity.city} Live Alert
                      </h2>
                      <p style={{ margin: 0, fontSize: 13.5, color: '#334155' }}>
                        Top active scam: <strong style={{ color: '#b45309' }}>{selectedCity.topScam}</strong>
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
                        {selectedCity.totalSignals}
                      </div>
                      <small style={{ color: '#64748b', fontWeight: 600 }}>
                        live {selectedCity.totalSignals === 1 ? 'signal' : 'signals'}
                      </small>
                    </div>
                  </div>
                );
              })()}

              {/* Safety Tip Box */}
              <div
                style={{
                  marginTop: 14,
                  padding: 12,
                  borderRadius: 10,
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  color: '#14532d',
                  fontSize: 13,
                  lineHeight: 1.45,
                }}
              >
                <strong style={{ display: 'block', marginBottom: 3 }}>🛡️ Local Safety Tip for {selectedCity.city}:</strong>
                {selectedCity.safetyTip}
              </div>

              {/* Category Breakdown */}
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Active Scam Breakdown in {selectedCity.city}
                </div>
                {(selectedCity.categories || []).length === 0 ? (
                  <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>
                    No scam reports or sightings logged in {selectedCity.city} yet for this timeframe. Log one below to alert your neighborhood.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(selectedCity.categories || []).slice(0, 4).map((cat) => (
                      <div key={cat.name}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 3 }}>
                          <span style={{ fontWeight: 600, color: '#1e293b' }}>{cat.name}</span>
                          <span style={{ color: '#64748b' }}>
                            {cat.count} ({cat.percentage}%)
                          </span>
                        </div>
                        <div style={{ height: 6, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${Math.max(6, cat.percentage)}%`,
                              height: '100%',
                              background: 'linear-gradient(90deg, #0284c7, #06b6d4)',
                              borderRadius: 999,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Drop Sighting / Quick Ping Box */}
              <div
                style={{
                  marginTop: 16,
                  padding: 13,
                  borderRadius: 12,
                  background: '#f8fafc',
                  border: droppedCoords ? '1.5px solid #16a34a' : '1px solid #e2e8f0',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>
                  {droppedCoords
                    ? `📌 Pin selected on map (${droppedCoords.lat.toFixed(3)}, ${droppedCoords.lng.toFixed(3)})`
                    : `🙋 Report a scam sighting in ${selectedCity.city}`}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <select
                    value={pingCategory || selectedCity.topScam}
                    onChange={(e) => setPingCategory(e.target.value)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      fontSize: 13,
                      background: '#fff',
                    }}
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={pingLocality}
                    onChange={(e) => setPingLocality(e.target.value)}
                    placeholder={`Neighborhood / Area (e.g. Kothrud, Hinjewadi)...`}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      fontSize: 13,
                    }}
                  />
                  <Button variant="primary" onClick={handleQuickPing} disabled={pingSubmitting}>
                    {pingSubmitting
                      ? 'Pinning to Map...'
                      : droppedCoords
                        ? '📌 Drop Sighting at Pinned Spot (+1)'
                        : userLocation
                          ? '📍 Log Sighting Near Me (+1)'
                          : `+1 Log Sighting in ${selectedCity.city}`}
                  </Button>
                </div>
                {pingSuccess && (
                  <div style={{ marginTop: 8, fontSize: 12.5, color: '#15803d', fontWeight: 600 }}>
                    ✓ {pingSuccess}
                  </div>
                )}
              </div>

              {/* Viral Share City Alert Actions */}
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Share Local Alert ({selectedCity.city})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button
                    type="button"
                    onClick={handleWhatsAppShare}
                    style={{
                      padding: '8px 13px',
                      borderRadius: 9,
                      border: 'none',
                      background: '#16a34a',
                      color: '#ffffff',
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    WhatsApp Alert
                  </button>
                  <Button
                    variant="secondary"
                    onClick={() => downloadCityAlertCard(selectedCity, rangeLabel)}
                  >
                    Download Poster
                  </Button>
                  <Button variant="ghost" onClick={handleCopyAlert}>
                    {copiedCity ? '✓ Copied' : 'Copy'}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '4px 10px',
                    borderRadius: 999,
                    fontSize: 11.5,
                    fontWeight: 700,
                    background: '#eff6ff',
                    color: '#0369a1',
                    border: '1px solid #bae6fd',
                  }}
                >
                  🇮🇳 ALL-INDIA LIVE RADAR
                </span>
                <h2 style={{ margin: '8px 0 4px', fontSize: 20, color: '#0f172a' }}>
                  Explore Live Reports Near You
                </h2>
                <p style={{ margin: 0, fontSize: 13.5, color: '#475569', lineHeight: 1.5 }}>
                  100% live data from real user reports & community sightings. Click <strong>📍 Use My Live Location</strong> above or pick any Indian city below to zoom straight into its streets.
                </p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                  Jump to a City
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) handleSelectCity(e.target.value, true);
                  }}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 8,
                    border: '1px solid #cbd5e1',
                    fontSize: 13.5,
                    background: '#fff',
                  }}
                >
                  <option value="">Select an Indian city (e.g. Pune, Mumbai, Bengaluru)...</option>
                  {cities.map((c) => (
                    <option key={c.city} value={c.city}>
                      {c.city}, {c.state} ({c.totalSignals} live)
                    </option>
                  ))}
                </select>
              </div>

              {/* Drop Sighting from pinned map spot or GPS */}
              <div
                style={{
                  padding: 13,
                  borderRadius: 12,
                  background: '#f8fafc',
                  border: droppedCoords ? '1.5px solid #16a34a' : '1px solid #e2e8f0',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>
                  {droppedCoords
                    ? `📌 Pin selected on map (${droppedCoords.lat.toFixed(3)}, ${droppedCoords.lng.toFixed(3)})`
                    : searchedPlace
                      ? `🔎 Log a Scam Sighting in ${searchedPlace.name}`
                      : '📌 Spot a Scam? Drop a Live Pin'}
                </div>
                <p style={{ margin: '0 0 10px', fontSize: 12.5, color: '#64748b', lineHeight: 1.45 }}>
                  Click <strong>📌 Pin an Area</strong> on the map, search any Indian city/town (like Jalgaon), or use GPS to log a live sighting immediately.
                </p>
                {(droppedCoords || userLocation || searchedPlace) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <select
                      value={pingCategory || 'UPI or Payment Fraud'}
                      onChange={(e) => setPingCategory(e.target.value)}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        fontSize: 13,
                        background: '#fff',
                      }}
                    >
                      {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={pingLocality}
                      onChange={(e) => setPingLocality(e.target.value)}
                      placeholder="Neighborhood / Area name..."
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        fontSize: 13,
                      }}
                    />
                    <Button variant="primary" onClick={handleQuickPing} disabled={pingSubmitting}>
                      {pingSubmitting ? 'Pinning to Map...' : '📌 Drop Live Sighting (+1)'}
                    </Button>
                  </div>
                )}
                {pingSuccess && (
                  <div style={{ marginTop: 8, fontSize: 12.5, color: '#15803d', fontWeight: 600 }}>
                    ✓ {pingSuccess}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Nearby / Neighborhood Street-Level Incidents Feed */}
      <section className="card" style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 17 }}>
              {userLocation
                ? `📍 Nearby Scam Alerts (Within ${radiusKm} km of Your Location)`
                : searchedPlace
                  ? `🔎 Scam Alerts Around ${searchedPlace.name} (Within ${radiusKm} km)`
                  : `📍 Neighborhood Hotspots in ${selectedCity?.city || 'India'}`}
            </h3>
            <small style={{ color: '#64748b' }}>
              Zoom in on the map above to inspect exact streets and landmarks, or click any area below.
            </small>
          </div>
          <span style={{ fontSize: 12.5, color: '#64748b', fontWeight: 600 }}>
            {areaPins.length} local alert{areaPins.length === 1 ? '' : 's'}
          </span>
        </div>

        {areaPins.length === 0 ? (
          <div style={{ padding: 18, borderRadius: 12, background: '#f8fafc', color: '#475569', fontSize: 13.5 }}>
            No scam sightings logged within {radiusKm} km yet. Try increasing the radius above or use{' '}
            <strong>📌 Pin an Area</strong> on the map to warn neighbors.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 12 }}>
            {areaPins.map((pin) => (
              <article
                key={pin.id}
                onClick={() => handleFocusPinCard(pin)}
                style={{
                  padding: 14,
                  borderRadius: 12,
                  border: focusedPin?.id === pin.id ? '2px solid #0284c7' : '1px solid #e2e8f0',
                  background: focusedPin?.id === pin.id ? '#f0f9ff' : '#ffffff',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <strong style={{ fontSize: 14.5, color: '#0f172a' }}>{pin.locality}</strong>
                  {typeof pin.distanceKm === 'number' ? (
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: '#eff6ff',
                        color: '#0369a1',
                      }}
                    >
                      {pin.distanceKm} km away
                    </span>
                  ) : (
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>
                      {pin.count > 1 ? `${pin.count} reports` : 'Live'}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 6 }}>
                  {pin.city}, {pin.state} • {pin.platform}
                </div>
                <div
                  style={{
                    display: 'inline-block',
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: '#fef3c7',
                    color: '#92400e',
                    fontSize: 11.5,
                    fontWeight: 700,
                    marginBottom: 6,
                  }}
                >
                  {pin.category}
                </div>
                <p style={{ margin: '0 0 8px', fontSize: 12.5, color: '#334155', lineHeight: 1.45 }}>
                  {pin.summary}
                </p>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#0284c7' }}>
                  📍 View pin on map →
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* All-India City Leaderboard */}
      <section className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 17 }}>All-India City Leaderboard</h3>
            <small style={{ color: '#64748b' }}>
              Click any city to zoom the street map right into that city and inspect its local areas.
            </small>
          </div>
          <span style={{ fontSize: 12.5, color: '#64748b', fontWeight: 600 }}>
            Showing {filteredCities.length} of {cities.length} cities
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
          {filteredCities.map((c, idx) => {
            const colors = getRiskColors(c.riskLevel);
            const isSelected = selectedCity?.city === c.city;
            return (
              <article
                key={c.city}
                onClick={() => handleSelectCity(c.city, true)}
                style={{
                  padding: 14,
                  borderRadius: 12,
                  border: isSelected ? '2px solid #0284c7' : '1px solid #e2e8f0',
                  background: isSelected ? '#f0f9ff' : '#ffffff',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: 15, color: '#0f172a' }}>
                    #{idx + 1} {c.city}
                  </strong>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: colors.bg,
                      color: colors.text,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    {c.riskLevel}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 6 }}>
                  {c.state} • {c.region}
                </div>
                <div style={{ fontSize: 13, color: '#1e293b', fontWeight: 600, marginBottom: 6 }}>
                  Top: {c.topScam}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#475569' }}>
                  <span>{c.totalSignals} live {c.totalSignals === 1 ? 'signal' : 'signals'}</span>
                  <span style={{ color: '#64748b', fontWeight: 600 }}>
                    {c.liveReportCount}R • {c.livePingCount}P
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 16,
            paddingTop: 12,
            borderTop: '1px solid #e2e8f0',
            fontSize: 12,
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Icon name="info" size={15} />
          <span>
            Map locations are privacy-jittered to neighborhood precision (~250m) so victim home addresses are never exposed. Always dial <strong>1930</strong> in an active financial fraud emergency.
          </span>
        </div>
      </section>
    </>
  );
}
