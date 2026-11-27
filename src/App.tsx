import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  antipode,
  compassDirection,
  formatCoordPair,
  formatCoordPlain,
  GeoPoint,
  haversineDistanceKm,
  initialBearingDeg,
} from './geo/geodesy';
import {
  PlaceEntry,
  RAIL_BOOKMARKS,
  resolveDestinationQuery,
  reverseGeocodePoint,
  WORLD_PLACES,
} from './geo/gazetteer';
import { ProjectionMode } from './geo/projection';
import { AsciiEarthCanvas, AsciiRampMode } from './map/AsciiEarthCanvas';
import { GazetteerSection, JourneyStop } from './components/GazetteerSection';
import { BrandTitleMark } from './components/BrandTitleMark';

interface PlaceMarker {
  name: string;
  country: string;
  point: GeoPoint;
}

const DEFAULT_ORIGIN: PlaceMarker = {
  name: 'LONDON',
  country: 'United Kingdom',
  point: { lat: 51.5072, lng: -0.1276 },
};

const DEFAULT_DEST: PlaceMarker = {
  name: 'SANTIAGO',
  country: 'Chile',
  point: { lat: -33.4489, lng: -70.6693 },
};

const DEFAULT_CENTER: GeoPoint = { lat: 5, lng: 2 };

function formatSignedPair(p: GeoPoint): string {
  return `${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`;
}

function formatMarkerLines(label: string, p: GeoPoint): [string, string, string] {
  const latStr = `${Math.abs(p.lat).toFixed(4)}° ${p.lat >= 0 ? 'N' : 'S'}`;
  const lngStr = `${Math.abs(p.lng).toFixed(4)}° ${p.lng >= 0 ? 'E' : 'W'}`;
  return [label, latStr, lngStr];
}

function readHashState(): {
  center: GeoPoint;
  zoom: number;
  projection: ProjectionMode;
} | null {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw) return null;
  const parts = raw.split(',');
  if (parts.length < 3) return null;
  const lat = parseFloat(parts[0]);
  const lng = parseFloat(parts[1]);
  const zoom = parseFloat(parts[2]);
  const proj = parts[3] === 'globe' ? 'globe' : 'flat';
  if (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Number.isFinite(zoom) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  ) {
    return {
      center: { lat, lng },
      zoom: Math.max(1, Math.min(24, zoom)),
      projection: proj,
    };
  }
  return null;
}

export default function App() {
  const initialHash = useMemo(() => readHashState(), []);

  const [projection, setProjection] = useState<ProjectionMode>(
    initialHash?.projection ?? 'flat'
  );
  const [rampMode, setRampMode] = useState<AsciiRampMode>('luminance');
  const [center, setCenter] = useState<GeoPoint>(
    initialHash?.center ?? DEFAULT_CENTER
  );
  const [zoom, setZoom] = useState<number>(initialHash?.zoom ?? 1);
  const [origin, setOrigin] = useState<PlaceMarker>(DEFAULT_ORIGIN);
  const [destination, setDestination] = useState<PlaceMarker>(DEFAULT_DEST);
  const [journey, setJourney] = useState<JourneyStop[]>(() => [
    {
      id: 'london',
      name: DEFAULT_ORIGIN.name,
      country: DEFAULT_ORIGIN.country,
      point: DEFAULT_ORIGIN.point,
      legKm: 0,
    },
    {
      id: 'santiago',
      name: DEFAULT_DEST.name,
      country: DEFAULT_DEST.country,
      point: DEFAULT_DEST.point,
      legKm: Math.round(haversineDistanceKm(DEFAULT_ORIGIN.point, DEFAULT_DEST.point)),
    },
  ]);

  const [queryText, setQueryText] = useState<string>(
    'Santiago / -33.4489, -70.6693'
  );
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [results, setResults] = useState<PlaceEntry[]>([]);
  const [searchStatus, setSearchStatus] = useState<'idle' | 'searching'>('idle');
  const [hoverPoint, setHoverPoint] = useState<GeoPoint | null>(null);
  const [screenCoords, setScreenCoords] = useState<{
    width: number;
    height: number;
    originPx: { x: number; y: number; visible: boolean };
    destPx: { x: number; y: number; visible: boolean };
  } | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const animRafRef = useRef<number | null>(null);
  const debounceRef = useRef<number | null>(null);

  const flyToLocation = useCallback(
    (
      targetCenter: GeoPoint,
      targetZoom: number,
      targetProjection?: ProjectionMode
    ) => {
      if (animRafRef.current) {
        cancelAnimationFrame(animRafRef.current);
      }
      if (targetProjection) {
        setProjection(targetProjection);
      }

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        setCenter(targetCenter);
        setZoom(targetZoom);
        return;
      }

      const startCenter = center;
      const startZoom = zoom;
      const durationMs = 760;
      const startTime = performance.now();

      let dLng = targetCenter.lng - startCenter.lng;
      if (dLng > 180) dLng -= 360;
      if (dLng < -180) dLng += 360;

      const step = (now: number) => {
        const rawT = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - rawT, 3);
        const rawLng = startCenter.lng + dLng * eased;
        const wrapped = ((((rawLng + 180) % 360) + 360) % 360) - 180;
        setCenter({
          lat: startCenter.lat + (targetCenter.lat - startCenter.lat) * eased,
          lng: wrapped === -180 && rawLng > 0 ? 180 : wrapped,
        });
        setZoom(startZoom + (targetZoom - startZoom) * eased);
        if (rawT < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
        }
      };
      animRafRef.current = requestAnimationFrame(step);
    },
    [center, zoom]
  );

  const appendJourneyStop = useCallback(
    (fromPt: GeoPoint, next: PlaceMarker) => {
      const legKm = Math.round(haversineDistanceKm(fromPt, next.point));
      setJourney((prev) => [
        ...prev.slice(-11),
        {
          id: `${next.name.toLowerCase()}-${Date.now()}`,
          name: next.name,
          country: next.country,
          point: next.point,
          legKm,
        },
      ]);
    },
    []
  );

  const navigateToPlace = useCallback(
    (entry: { name: string; country: string; lat: number; lng: number; recommendedZoom?: number }) => {
      const prevDest = destination;
      setOrigin(prevDest);
      const nextDest: PlaceMarker = {
        name: entry.name.toUpperCase(),
        country: entry.country,
        point: { lat: entry.lat, lng: entry.lng },
      };
      setDestination(nextDest);
      appendJourneyStop(prevDest.point, nextDest);

      const displayLabel = entry.name.charAt(0) + entry.name.slice(1).toLowerCase();
      setQueryText(`${displayLabel} / ${formatSignedPair(nextDest.point)}`);
      setSearchOpen(false);

      const nextZoom =
        projection === 'globe'
          ? Math.max(1.2, zoom)
          : Math.max(1.85, entry.recommendedZoom ?? 2.6);
      flyToLocation(nextDest.point, nextZoom);
    },
    [appendJourneyStop, destination, flyToLocation, projection, zoom]
  );

  const handleRandomJump = useCallback(() => {
    const pool = WORLD_PLACES.filter(
      (p) => p.name.toUpperCase() !== destination.name.toUpperCase()
    );
    const picked = pool[Math.floor(Math.random() * pool.length)] ?? WORLD_PLACES[0];
    navigateToPlace(picked);
  }, [destination.name, navigateToPlace]);

  useEffect(() => {
    const hash = `#${center.lat.toFixed(4)},${center.lng.toFixed(4)},${zoom.toFixed(
      2
    )},${projection}`;
    if (
      center.lat !== DEFAULT_CENTER.lat ||
      center.lng !== DEFAULT_CENTER.lng ||
      zoom !== 1 ||
      projection !== 'flat'
    ) {
      window.history.replaceState(null, '', hash);
    }
  }, [center, zoom, projection]);

  // Global keyboard shortcuts: / focus omnibox, g toggle projection, r random jump, +/- zoom
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';
      if (e.key === '/' && !inInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
        searchInputRef.current?.blur();
      } else if (!inInput && (e.key === 'g' || e.key === 'G')) {
        const nextProj: ProjectionMode = projection === 'globe' ? 'flat' : 'globe';
        flyToLocation(
          nextProj === 'globe' ? destination.point : DEFAULT_CENTER,
          nextProj === 'globe' ? Math.max(1.2, zoom) : 1,
          nextProj
        );
      } else if (!inInput && (e.key === 'r' || e.key === 'R')) {
        handleRandomJump();
      } else if (!inInput && (e.key === '=' || e.key === '+')) {
        setZoom((z) => Math.min(24, Number((z * 1.35).toFixed(2))));
      } else if (!inInput && e.key === '-') {
        setZoom((z) => Math.max(1, Number((z * 0.74).toFixed(2))));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [destination.point, flyToLocation, handleRandomJump, projection, searchOpen, zoom]);

  const handleQueryChange = (value: string) => {
    setQueryText(value);
    setSearchOpen(true);
    if (debounceRef.current) window.clearTimeout(debounceRef.current);

    debounceRef.current = window.setTimeout(async () => {
      setSearchStatus('searching');
      const matches = await resolveDestinationQuery(value);
      setResults(matches);
      setSearchStatus('idle');
    }, 180);
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchStatus('searching');
    const matches = await resolveDestinationQuery(queryText);
    setSearchStatus('idle');
    if (matches.length > 0) {
      navigateToPlace(matches[0]);
    }
  };

  const handleMapClick = async (point: GeoPoint) => {
    const prevDest = destination;
    setOrigin(prevDest);
    const provisional: PlaceMarker = {
      name: `${Math.abs(point.lat).toFixed(2)}°${point.lat >= 0 ? 'N' : 'S'}`,
      country: `${Math.abs(point.lng).toFixed(2)}°${point.lng >= 0 ? 'E' : 'W'}`,
      point,
    };
    setDestination(provisional);
    appendJourneyStop(prevDest.point, provisional);
    setQueryText(`${formatSignedPair(point)}`);
    setSearchOpen(false);

    const resolved = await reverseGeocodePoint(point);
    setDestination((curr) =>
      curr.point.lat === point.lat && curr.point.lng === point.lng
        ? { ...curr, name: resolved.name, country: resolved.country }
        : curr
    );
  };

  const distanceKm = Math.round(
    haversineDistanceKm(origin.point, destination.point)
  );
  const bearing = Math.round(
    initialBearingDeg(origin.point, destination.point)
  );
  const dir = compassDirection(bearing);
  const anti = antipode(destination.point);

  const originLines = formatMarkerLines(origin.name, origin.point);
  const destLines = formatMarkerLines(destination.name, destination.point);

  const displayDistance = distanceKm.toLocaleString('en-US');
  const displayBearing = bearing;
  const displayAntipode = formatCoordPlain(anti, 2);

  return (
    <div className="atlas-root">
      <main className="hero-frame" aria-label="Atlas Reach Interactive World Map">
        <header className="header-bar" data-region="header-bar">
          <h1 className="brand-title" data-region="brand-title">
            <button
              type="button"
              className="brand-reset-btn"
              aria-label="Atlas Reach — Reset world view"
              onClick={() => {
                setOrigin(DEFAULT_ORIGIN);
                setDestination(DEFAULT_DEST);
                setQueryText('Santiago / -33.4489, -70.6693');
                setSearchOpen(false);
                flyToLocation(DEFAULT_CENTER, 1, 'flat');
              }}
              title="Reset world view to London → Santiago"
            >
              <BrandTitleMark />
            </button>
          </h1>

          <div className="search-wrap" data-region="search-input">
            <form className="search-form" onSubmit={handleSearchSubmit}>
              <span className="search-prompt" aria-hidden="true">
                &gt; goto
              </span>
              <input
                ref={searchInputRef}
                type="text"
                className="search-field"
                aria-label="Search destination city, place, or coordinates"
                value={queryText}
                onFocus={() => {
                  setSearchOpen(true);
                  void resolveDestinationQuery(queryText).then(setResults);
                }}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="City, landmark, or lat, lng"
              />
            </form>

            {searchOpen && (
              <div
                className="search-dropdown"
                role="listbox"
                aria-label="Destination suggestions"
              >
                <div className="search-dropdown-meta">
                  <span>
                    {searchStatus === 'searching'
                      ? 'SCANNING GAZETTEER...'
                      : 'SELECT TARGET OR PRESS ENTER'}
                  </span>
                  <button
                    type="button"
                    className="close-dropdown-btn"
                    onClick={() => setSearchOpen(false)}
                  >
                    [ESC]
                  </button>
                </div>
                {results.length === 0 ? (
                  <div className="search-empty">
                    Enter city name or coordinates like 35.6762, 139.6503
                  </div>
                ) : (
                  results.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="search-result-row"
                      onClick={() => navigateToPlace(item)}
                    >
                      <span className="result-name">{item.name}</span>
                      <span className="result-coords">
                        {formatCoordPair({ lat: item.lat, lng: item.lng }, 2)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="projection-toggle" data-region="projection-toggle">
            <span className="proj-prefix">PROJECTION</span>
            <span className="proj-brackets">
              [<button
                type="button"
                className={`proj-btn ${projection === 'globe' ? 'is-underlined' : ''}`}
                onClick={() =>
                  flyToLocation(
                    projection === 'globe' ? center : destination.point,
                    projection === 'globe' ? zoom : Math.max(1.2, zoom),
                    'globe'
                  )
                }
              >
                GLOBE
              </button>
              <span className="proj-sep">|</span>
              <button
                type="button"
                className={`proj-btn ${projection === 'flat' ? 'is-underlined' : ''}`}
                onClick={() => flyToLocation(DEFAULT_CENTER, 1, 'flat')}
              >
                FLAT
              </button>]
            </span>
          </div>

          <button
            type="button"
            className="random-jump-btn"
            data-region="random-jump-btn"
            onClick={handleRandomJump}
          >
            [RANDOM JUMP]
          </button>
        </header>

        <section
          className="world-map-stage"
          data-region="world-map-canvas"
          aria-label="Interactive Global ASCII Map"
        >
          <AsciiEarthCanvas
            center={center}
            zoom={zoom}
            projection={projection}
            rampMode={rampMode}
            origin={origin.point}
            destination={destination.point}
            onCenterChange={setCenter}
            onZoomChange={setZoom}
            onPickPoint={(pt) => {
              void handleMapClick(pt);
            }}
            onHoverPoint={setHoverPoint}
            onScreenCoordsUpdate={setScreenCoords}
          />

          {screenCoords?.originPx.visible && (
            <div
              className="map-callout map-callout-origin"
              data-region="origin-label"
              style={{
                left: `${(screenCoords.originPx.x / screenCoords.width) * 100}%`,
                top: `${(screenCoords.originPx.y / screenCoords.height) * 100}%`,
              }}
            >
              <span>{originLines[0]}</span>
              <span>{originLines[1]}</span>
              <span>{originLines[2]}</span>
            </div>
          )}

          {screenCoords?.destPx.visible && (
            <div
              className="map-callout map-callout-destination"
              data-region="destination-label"
              style={{
                left: `${(screenCoords.destPx.x / screenCoords.width) * 100}%`,
                top: `${(screenCoords.destPx.y / screenCoords.height) * 100}%`,
              }}
            >
              <span>{destLines[0]}</span>
              <span>{destLines[1]}</span>
              <span>{destLines[2]}</span>
            </div>
          )}
        </section>

        <aside
          className="waypoint-rail"
          data-region="waypoint-rail"
          aria-label="Quick Jump Destinations"
        >
          {RAIL_BOOKMARKS.map((place) => {
            const isActive = destination.name === place.name.toUpperCase();
            return (
              <button
                key={place.id}
                type="button"
                className={`waypoint-cell ${isActive ? 'is-active' : ''}`}
                data-region={`waypoint-${place.id}`}
                onClick={() => navigateToPlace(place)}
              >
                <span className="waypoint-label">{place.name}</span>
              </button>
            );
          })}
        </aside>

        <footer className="telemetry-bar" data-region="telemetry-bar">
          <div className="telemetry-status" data-region="telemetry-status">
            DIST {displayDistance} KM | BRG {String(displayBearing).padStart(3, '0')} DEG {dir} | ANTIPODE {displayAntipode}
          </div>
          <div className="telemetry-right">
            {hoverPoint && (
              <span className="telemetry-hover">
                CURSOR {formatCoordPlain(hoverPoint, 2)} · Z{zoom.toFixed(1)}
              </span>
            )}
            <a className="gazetteer-jump-link" href="#gazetteer">
              [GAZETTEER ↓]
            </a>
          </div>
        </footer>
      </main>

      <GazetteerSection
        origin={origin}
        destination={destination}
        zoom={zoom}
        projection={projection}
        rampMode={rampMode}
        journey={journey}
        onSelectPlace={navigateToPlace}
        onJumpToStop={(stop) => {
          navigateToPlace({
            name: stop.name,
            country: stop.country,
            lat: stop.point.lat,
            lng: stop.point.lng,
          });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onClearJourney={() => {
          setOrigin(DEFAULT_ORIGIN);
          setDestination(DEFAULT_DEST);
          setQueryText('Santiago / -33.4489, -70.6693');
          setJourney([
            {
              id: 'london',
              name: DEFAULT_ORIGIN.name,
              country: DEFAULT_ORIGIN.country,
              point: DEFAULT_ORIGIN.point,
              legKm: 0,
            },
            {
              id: 'santiago',
              name: DEFAULT_DEST.name,
              country: DEFAULT_DEST.country,
              point: DEFAULT_DEST.point,
              legKm: Math.round(
                haversineDistanceKm(DEFAULT_ORIGIN.point, DEFAULT_DEST.point)
              ),
            },
          ]);
          flyToLocation(DEFAULT_CENTER, 1, 'flat');
        }}
        onProjectionChange={(proj) =>
          flyToLocation(
            proj === 'globe' ? destination.point : DEFAULT_CENTER,
            proj === 'globe' ? Math.max(1.2, zoom) : 1,
            proj
          )
        }
        onRampChange={setRampMode}
        onZoomStep={(factor) =>
          setZoom((z) => Math.max(1, Math.min(24, Number((z * factor).toFixed(2)))))
        }
      />
    </div>
  );
}
