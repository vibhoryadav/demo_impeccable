import React, { useMemo, useState } from 'react';
import {
  antipode,
  compassDirection,
  estimateFlightDuration,
  formatCoordPair,
  formatDMS,
  GeoPoint,
  haversineDistanceKm,
  initialBearingDeg,
} from '../geo/geodesy';
import { PlaceEntry, WORLD_PLACES } from '../geo/gazetteer';
import { ProjectionMode } from '../geo/projection';
import { AsciiRampMode } from '../map/AsciiEarthCanvas';

export interface JourneyStop {
  id: string;
  name: string;
  country: string;
  point: GeoPoint;
  legKm: number;
}

interface GazetteerSectionProps {
  origin: { name: string; country: string; point: GeoPoint };
  destination: { name: string; country: string; point: GeoPoint };
  zoom: number;
  projection: ProjectionMode;
  rampMode: AsciiRampMode;
  journey: JourneyStop[];
  onSelectPlace: (place: PlaceEntry) => void;
  onJumpToStop: (stop: JourneyStop) => void;
  onClearJourney: () => void;
  onProjectionChange: (proj: ProjectionMode) => void;
  onRampChange: (ramp: AsciiRampMode) => void;
  onZoomStep: (delta: number) => void;
}

const REGION_FILTERS: readonly ('ALL' | PlaceEntry['region'])[] = [
  'ALL',
  'Americas',
  'Europe',
  'Africa',
  'Asia',
  'Oceania',
  'Polar & Oceans',
];

export const GazetteerSection: React.FC<GazetteerSectionProps> = ({
  origin,
  destination,
  zoom,
  projection,
  rampMode,
  journey,
  onSelectPlace,
  onJumpToStop,
  onClearJourney,
  onProjectionChange,
  onRampChange,
  onZoomStep,
}) => {
  const [regionFilter, setRegionFilter] = useState<'ALL' | PlaceEntry['region']>('ALL');
  const [copiedLabel, setCopiedLabel] = useState<'coords' | 'url' | null>(null);

  const filteredPlaces = useMemo(() => {
    if (regionFilter === 'ALL') return WORLD_PLACES;
    return WORLD_PLACES.filter((p) => p.region === regionFilter);
  }, [regionFilter]);

  const distanceKm = Math.round(haversineDistanceKm(origin.point, destination.point));
  const distanceMi = Math.round(distanceKm * 0.621371);
  const bearing = Math.round(initialBearingDeg(origin.point, destination.point));
  const compass = compassDirection(bearing);
  const destAntipode = antipode(destination.point);
  const totalJourneyKm = journey.reduce((acc, s) => acc + s.legKm, 0);
  const meterSegments = 16;
  const filledMeter = Math.min(
    meterSegments,
    Math.max(1, Math.round((distanceKm / 20037) * meterSegments))
  );
  const arcMeterBar = `[${'|'.repeat(filledMeter)}${'.'.repeat(
    meterSegments - filledMeter
  )}]`;

  const handleCopy = async (kind: 'coords' | 'url') => {
    const text =
      kind === 'coords'
        ? `${destination.point.lat.toFixed(5)}, ${destination.point.lng.toFixed(5)}`
        : window.location.href;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLabel(kind);
      window.setTimeout(() => setCopiedLabel(null), 1800);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  return (
    <section
      id="gazetteer"
      className="gazetteer-section"
      aria-label="Active Vector Dossier and World Gazetteer Index"
    >
      <div className="gazetteer-grid-top">
        <div className="dossier-panel">
          <div className="panel-header-row">
            <h2 className="panel-title">::: ACTIVE DESTINATION DOSSIER</h2>
            <div className="panel-actions">
              <button
                type="button"
                className="mono-action-btn"
                onClick={() => void handleCopy('coords')}
              >
                {copiedLabel === 'coords' ? '[COPIED COORDS]' : '[COPY LAT/LNG]'}
              </button>
              <button
                type="button"
                className="mono-action-btn"
                onClick={() => void handleCopy('url')}
              >
                {copiedLabel === 'url' ? '[LINK COPIED]' : '[SHARE URL]'}
              </button>
            </div>
          </div>

          <div className="dossier-coords-grid">
            <div className="dossier-cell">
              <span className="cell-key">TARGET POINT</span>
              <strong className="cell-val-bright">
                {destination.name} ({destination.country})
              </strong>
            </div>
            <div className="dossier-cell">
              <span className="cell-key">ORIGIN BASE</span>
              <strong className="cell-val">
                {origin.name} ({origin.country})
              </strong>
            </div>
            <div className="dossier-cell">
              <span className="cell-key">DECIMAL / DMS</span>
              <span className="cell-val">
                {formatCoordPair(destination.point, 4)} · {formatDMS(destination.point.lat, true)},{' '}
                {formatDMS(destination.point.lng, false)}
              </span>
            </div>
            <div className="dossier-cell">
              <span className="cell-key">ANTIPODE POINT</span>
              <span className="cell-val">{formatCoordPair(destAntipode, 4)}</span>
            </div>
            <div className="dossier-cell">
              <span className="cell-key">GREAT-CIRCLE ARC</span>
              <span className="cell-val">
                {distanceKm.toLocaleString('en-US')} KM / {distanceMi.toLocaleString('en-US')} MI · BEARING{' '}
                {String(bearing).padStart(3, '0')}° {compass}
              </span>
              <span className="arc-meter-readout">
                {arcMeterBar} {distanceKm.toLocaleString('en-US')} / 20,037 KM MAX
              </span>
            </div>
            <div className="dossier-cell">
              <span className="cell-key">JET TRANSIT EST. (@ 880 KM/H)</span>
              <span className="cell-val">{estimateFlightDuration(distanceKm)}</span>
            </div>
          </div>
        </div>

        <div className="instrument-panel">
          <div className="panel-header-row">
            <h2 className="panel-title">::: RENDERER &amp; KEYBOARD INSTRUMENTS</h2>
            <span className="zoom-readout">SCALE Z{zoom.toFixed(1)}</span>
          </div>

          <div className="instrument-rows">
            <div className="instrument-row">
              <span className="cell-key">PROJECTION MODE</span>
              <div className="instrument-btn-group">
                <button
                  type="button"
                  className={`mono-toggle-btn ${projection === 'globe' ? 'is-on' : ''}`}
                  onClick={() => onProjectionChange('globe')}
                >
                  [3D GLOBE]
                </button>
                <button
                  type="button"
                  className={`mono-toggle-btn ${projection === 'flat' ? 'is-on' : ''}`}
                  onClick={() => onProjectionChange('flat')}
                >
                  [FLAT CHART]
                </button>
              </div>
            </div>

            <div className="instrument-row">
              <span className="cell-key">ASCII GLYPH RAMP</span>
              <div className="instrument-btn-group">
                {(['luminance', 'density', 'minimal'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`mono-toggle-btn ${rampMode === mode ? 'is-on' : ''}`}
                    onClick={() => onRampChange(mode)}
                  >
                    [{mode.toUpperCase()}]
                  </button>
                ))}
              </div>
            </div>

            <div className="instrument-row">
              <span className="cell-key">CAMERA ZOOM</span>
              <div className="instrument-btn-group">
                <button
                  type="button"
                  className="mono-toggle-btn"
                  onClick={() => onZoomStep(1.45)}
                >
                  [+ ZOOM IN]
                </button>
                <button
                  type="button"
                  className="mono-toggle-btn"
                  onClick={() => onZoomStep(0.7)}
                >
                  [- ZOOM OUT]
                </button>
              </div>
            </div>

            <div className="shortcut-legend">
              <span>[/] SEARCH PLACE OR LAT,LNG</span>
              <span>[G] GLOBE / FLAT</span>
              <span>[R] RANDOM JUMP</span>
              <span>[DRAG / CLICK] PAN &amp; PIN ANYWHERE</span>
            </div>
          </div>
        </div>
      </div>

      <div className="journey-strip">
        <div className="panel-header-row">
          <h2 className="panel-title">
            ::: WAYPOINT TELEMETRY LOG ({journey.length} STOPS · TOTAL {totalJourneyKm.toLocaleString('en-US')} KM)
          </h2>
          {journey.length > 2 && (
            <button type="button" className="mono-action-btn" onClick={onClearJourney}>
              [RESET ROUTE]
            </button>
          )}
        </div>
        <div className="journey-legs" role="list">
          {journey.map((stop, idx) => (
            <button
              key={`${stop.id}-${idx}`}
              type="button"
              role="listitem"
              className={`journey-stop-chip ${
                idx === journey.length - 1 ? 'is-latest' : ''
              }`}
              onClick={() => onJumpToStop(stop)}
            >
              <span>
                #{String(idx + 1).padStart(2, '0')} {stop.name}
              </span>
              <span className="stop-meta">
                {stop.legKm > 0 ? `+${stop.legKm.toLocaleString('en-US')} KM` : 'ORIGIN'}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="gazetteer-directory">
        <div className="panel-header-row directory-header">
          <h2 className="panel-title">::: GLOBAL GAZETTEER INDEX ({filteredPlaces.length} DESTINATIONS)</h2>
          <div className="region-tabs" role="tablist" aria-label="Filter world destinations by region">
            {REGION_FILTERS.map((region) => (
              <button
                key={region}
                type="button"
                role="tab"
                aria-selected={regionFilter === region}
                className={`region-tab-btn ${regionFilter === region ? 'is-selected' : ''}`}
                onClick={() => setRegionFilter(region)}
              >
                {region.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="directory-ledger-head" aria-hidden="true">
          <span>DESTINATION</span>
          <span>TERRITORY</span>
          <span>COORDINATES</span>
          <span>GEODESIC BRIEF</span>
        </div>

        <div className="directory-table-grid">
          {filteredPlaces.map((place) => {
            const active = place.name.toUpperCase() === destination.name.toUpperCase();
            return (
              <button
                key={place.id}
                type="button"
                className={`directory-entry ${active ? 'is-active' : ''}`}
                onClick={() => {
                  onSelectPlace(place);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span className="entry-name">
                  {active ? '> ' : ''}
                  {place.name}
                </span>
                <span className="entry-region">{place.country}</span>
                <span className="entry-coords">
                  {formatCoordPair({ lat: place.lat, lng: place.lng }, 2)}
                </span>
                <span className="entry-note">{place.note}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
