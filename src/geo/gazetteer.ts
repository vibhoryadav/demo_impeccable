import { GeoPoint, parseCoordinateQuery } from './geodesy';

export interface PlaceEntry {
  id: string;
  name: string;
  country: string;
  region:
    | 'Europe'
    | 'Americas'
    | 'Africa'
    | 'Asia'
    | 'Oceania'
    | 'Polar & Oceans';
  lat: number;
  lng: number;
  note: string;
  recommendedZoom?: number;
}

export const WORLD_PLACES: readonly PlaceEntry[] = [
  {
    id: 'london',
    name: 'LONDON',
    country: 'United Kingdom',
    region: 'Europe',
    lat: 51.5072,
    lng: -0.1276,
    note: 'Prime Meridian gateway on the Thames.',
    recommendedZoom: 4.5,
  },
  {
    id: 'santiago',
    name: 'SANTIAGO',
    country: 'Chile',
    region: 'Americas',
    lat: -33.4489,
    lng: -70.6693,
    note: 'Andean basin capital framed by high cordillera ridges.',
    recommendedZoom: 4.2,
  },
  {
    id: 'tokyo',
    name: 'TOKYO',
    country: 'Japan',
    region: 'Asia',
    lat: 35.6762,
    lng: 139.6503,
    note: 'Kanto Plain Pacific megalopolis facing Tokyo Bay.',
    recommendedZoom: 4.6,
  },
  {
    id: 'reykjavik',
    name: 'REYKJAVIK',
    country: 'Iceland',
    region: 'Europe',
    lat: 64.1466,
    lng: -21.9426,
    note: 'North Atlantic sub-polar capital along the Mid-Atlantic Ridge.',
    recommendedZoom: 4.8,
  },
  {
    id: 'ushuaia',
    name: 'USHUAIA',
    country: 'Argentina',
    region: 'Americas',
    lat: -54.8019,
    lng: -68.303,
    note: 'Beagle Channel port at the southern tip of Tierra del Fuego.',
    recommendedZoom: 4.8,
  },
  {
    id: 'timbuktu',
    name: 'TIMBUKTU',
    country: 'Mali',
    region: 'Africa',
    lat: 16.7666,
    lng: -3.0026,
    note: 'Trans-Saharan crossroads north of the Niger River bend.',
    recommendedZoom: 4.5,
  },
  {
    id: 'mariana',
    name: 'MARIANA TRENCH',
    country: 'Western Pacific',
    region: 'Polar & Oceans',
    lat: 11.3733,
    lng: 142.5917,
    note: 'Challenger Deep: deepest surveyed oceanic trench on Earth.',
    recommendedZoom: 3.6,
  },
  {
    id: 'cairo',
    name: 'CAIRO',
    country: 'Egypt',
    region: 'Africa',
    lat: 30.0444,
    lng: 31.2357,
    note: 'Nile Delta apex linking African highlands and Mediterranean sea.',
    recommendedZoom: 4.4,
  },
  {
    id: 'buenos-aires',
    name: 'BUENOS AIRES',
    country: 'Argentina',
    region: 'Americas',
    lat: -34.6037,
    lng: -58.3816,
    note: 'Rio de la Plata estuary metropolis on the South Atlantic shore.',
    recommendedZoom: 4.4,
  },
  {
    id: 'kyoto',
    name: 'KYOTO',
    country: 'Japan',
    region: 'Asia',
    lat: 35.0116,
    lng: 135.7681,
    note: 'Yamashiro mountain basin city in western Honshu.',
    recommendedZoom: 5.0,
  },
  {
    id: 'new-york',
    name: 'NEW YORK',
    country: 'United States',
    region: 'Americas',
    lat: 40.7128,
    lng: -74.006,
    note: 'Hudson-Atlantic harbor archipelago.',
    recommendedZoom: 4.8,
  },
  {
    id: 'paris',
    name: 'PARIS',
    country: 'France',
    region: 'Europe',
    lat: 48.8566,
    lng: 2.3522,
    note: 'Seine basin crossroads of continental Europe.',
    recommendedZoom: 4.8,
  },
  {
    id: 'zurich',
    name: 'ZURICH',
    country: 'Switzerland',
    region: 'Europe',
    lat: 47.3769,
    lng: 8.5417,
    note: 'Alpine foreland survey hub on the Limmat.',
    recommendedZoom: 5.2,
  },
  {
    id: 'everest',
    name: 'MOUNT EVEREST',
    country: 'Nepal / China',
    region: 'Asia',
    lat: 27.9881,
    lng: 86.925,
    note: 'Sagarmatha / Chomolungma crest along the High Himalaya.',
    recommendedZoom: 5.2,
  },
  {
    id: 'kathmandu',
    name: 'KATHMANDU',
    country: 'Nepal',
    region: 'Asia',
    lat: 27.7172,
    lng: 85.324,
    note: 'Himalayan valley capital at 1,400 meters.',
    recommendedZoom: 5.0,
  },
  {
    id: 'cape-town',
    name: 'CAPE TOWN',
    country: 'South Africa',
    region: 'Africa',
    lat: -33.9249,
    lng: 18.4241,
    note: 'Table Mountain peninsula dividing Atlantic and Indian swells.',
    recommendedZoom: 4.6,
  },
  {
    id: 'nairobi',
    name: 'NAIROBI',
    country: 'Kenya',
    region: 'Africa',
    lat: -1.2921,
    lng: 36.8219,
    note: 'East African Rift plateau capital near the equator.',
    recommendedZoom: 4.5,
  },
  {
    id: 'singapore',
    name: 'SINGAPORE',
    country: 'Singapore',
    region: 'Asia',
    lat: 1.3521,
    lng: 103.8198,
    note: 'Equatorial Malacca Strait maritime crossroads.',
    recommendedZoom: 5.2,
  },
  {
    id: 'mumbai',
    name: 'MUMBAI',
    country: 'India',
    region: 'Asia',
    lat: 19.076,
    lng: 72.8777,
    note: 'Arabian Sea archipelago port on India’s Konkan coast.',
    recommendedZoom: 4.6,
  },
  {
    id: 'pune',
    name: 'PUNE',
    country: 'India',
    region: 'Asia',
    lat: 18.5204,
    lng: 73.8567,
    note: 'Deccan plateau confluence east of the Sahyadri Western Ghats.',
    recommendedZoom: 4.8,
  },
  {
    id: 'new-delhi',
    name: 'NEW DELHI',
    country: 'India',
    region: 'Asia',
    lat: 28.6139,
    lng: 77.209,
    note: 'Indo-Gangetic plain capital along the Yamuna.',
    recommendedZoom: 4.6,
  },
  {
    id: 'sydney',
    name: 'SYDNEY',
    country: 'Australia',
    region: 'Oceania',
    lat: -33.8688,
    lng: 151.2093,
    note: 'Tasman Sea ria harbor east of the Blue Mountains.',
    recommendedZoom: 4.6,
  },
  {
    id: 'auckland',
    name: 'AUCKLAND',
    country: 'New Zealand',
    region: 'Oceania',
    lat: -36.8485,
    lng: 174.7633,
    note: 'Volcanic isthmus linking the Tasman Sea and Hauraki Gulf.',
    recommendedZoom: 4.8,
  },
  {
    id: 'honolulu',
    name: 'HONOLULU',
    country: 'Hawaii, USA',
    region: 'Oceania',
    lat: 21.3069,
    lng: -157.8583,
    note: 'Central Pacific volcanic archipelago waypoint.',
    recommendedZoom: 4.6,
  },
  {
    id: 'svalbard',
    name: 'LONGYEARBYEN',
    country: 'Svalbard, Norway',
    region: 'Polar & Oceans',
    lat: 78.2232,
    lng: 15.6267,
    note: 'High Arctic settlement bordering the Greenland Sea.',
    recommendedZoom: 4.5,
  },
  {
    id: 'mcmurdo',
    name: 'MCMURDO',
    country: 'Ross Island, Antarctica',
    region: 'Polar & Oceans',
    lat: -77.8419,
    lng: 166.6863,
    note: 'Antarctic research station at the edge of the Ross Ice Shelf.',
    recommendedZoom: 4.2,
  },
  {
    id: 'easter-island',
    name: 'RAPA NUI',
    country: 'Chile',
    region: 'Oceania',
    lat: -27.1127,
    lng: -109.3497,
    note: 'Remote southeastern Pacific volcanic triangle.',
    recommendedZoom: 4.6,
  },
  {
    id: 'machu-picchu',
    name: 'CUSCO / MACHU PICCHU',
    country: 'Peru',
    region: 'Americas',
    lat: -13.1631,
    lng: -72.545,
    note: 'Urubamba gorge ridge high in the Peruvian Andes.',
    recommendedZoom: 5.0,
  },
  {
    id: 'mexico-city',
    name: 'MEXICO CITY',
    country: 'Mexico',
    region: 'Americas',
    lat: 19.4326,
    lng: -99.1332,
    note: 'High-altitude Valley of Mexico basin.',
    recommendedZoom: 4.5,
  },
  {
    id: 'anchorage',
    name: 'ANCHORAGE',
    country: 'Alaska, USA',
    region: 'Americas',
    lat: 61.2181,
    lng: -149.9003,
    note: 'Cook Inlet great-circle crossroads facing the Chugach peaks.',
    recommendedZoom: 4.5,
  },
  {
    id: 'san-francisco',
    name: 'SAN FRANCISCO',
    country: 'United States',
    region: 'Americas',
    lat: 37.7749,
    lng: -122.4194,
    note: 'Golden Gate Pacific headland on the San Andreas fault.',
    recommendedZoom: 4.8,
  },
  {
    id: 'manaus',
    name: 'MANAUS',
    country: 'Brazil',
    region: 'Americas',
    lat: -3.119,
    lng: -60.0217,
    note: 'Confluence of the Rio Negro and Amazon River basin.',
    recommendedZoom: 4.2,
  },
  {
    id: 'istanbul',
    name: 'ISTANBUL',
    country: 'Turkey',
    region: 'Europe',
    lat: 41.0082,
    lng: 28.9784,
    note: 'Bosphorus Strait connecting Europe, Asia, and the Black Sea.',
    recommendedZoom: 4.8,
  },
  {
    id: 'marrakech',
    name: 'MARRAKECH',
    country: 'Morocco',
    region: 'Africa',
    lat: 31.6295,
    lng: -7.9811,
    note: 'Oasis foothill city north of the High Atlas peaks.',
    recommendedZoom: 4.6,
  },
  {
    id: 'samarkand',
    name: 'SAMARKAND',
    country: 'Uzbekistan',
    region: 'Asia',
    lat: 39.6542,
    lng: 66.9597,
    note: 'Silk Road oasis between the Amu Darya and Syr Darya rivers.',
    recommendedZoom: 4.8,
  },
  {
    id: 'vladivostok',
    name: 'VLADIVOSTOK',
    country: 'Russia',
    region: 'Asia',
    lat: 43.1332,
    lng: 131.9113,
    note: 'Golden Horn Pacific harbor at the Sea of Japan.',
    recommendedZoom: 4.4,
  },
  {
    id: 'seoul',
    name: 'SEOUL',
    country: 'South Korea',
    region: 'Asia',
    lat: 37.5665,
    lng: 126.978,
    note: 'Han River basin ringed by granite peaks.',
    recommendedZoom: 4.8,
  },
  {
    id: 'point-nemo',
    name: 'POINT NEMO',
    country: 'South Pacific',
    region: 'Polar & Oceans',
    lat: -48.8767,
    lng: -123.3933,
    note: 'Oceanic pole of inaccessibility, 2,688 km from nearest land.',
    recommendedZoom: 2.8,
  },
  {
    id: 'stockholm',
    name: 'STOCKHOLM',
    country: 'Sweden',
    region: 'Europe',
    lat: 59.3293,
    lng: 18.0686,
    note: 'Fourteen-island archipelago where Lake Malaren meets the Baltic.',
    recommendedZoom: 4.8,
  },
  {
    id: 'lisbon',
    name: 'LISBON',
    country: 'Portugal',
    region: 'Europe',
    lat: 38.7223,
    lng: -9.1393,
    note: 'Tagus River estuary facing the open North Atlantic.',
    recommendedZoom: 4.8,
  },
  {
    id: 'lagos',
    name: 'LAGOS',
    country: 'Nigeria',
    region: 'Africa',
    lat: 6.5244,
    lng: 3.3792,
    note: 'Gulf of Guinea lagoon megacity.',
    recommendedZoom: 4.8,
  },
  {
    id: 'addis-ababa',
    name: 'ADDIS ABABA',
    country: 'Ethiopia',
    region: 'Africa',
    lat: 9.032,
    lng: 38.7469,
    note: 'Highland plateau basin below Mount Entoto.',
    recommendedZoom: 4.6,
  },
  {
    id: 'rio',
    name: 'RIO DE JANEIRO',
    country: 'Brazil',
    region: 'Americas',
    lat: -22.9068,
    lng: -43.1729,
    note: 'Guanabara Bay granite peaks facing the South Atlantic.',
    recommendedZoom: 4.8,
  },
  {
    id: 'dubai',
    name: 'DUBAI',
    country: 'United Arab Emirates',
    region: 'Asia',
    lat: 25.2048,
    lng: 55.2708,
    note: 'Persian Gulf coastal hub bridging Europe and South Asia.',
    recommendedZoom: 4.8,
  },
];

export const RAIL_BOOKMARKS: readonly PlaceEntry[] = [
  WORLD_PLACES.find((p) => p.id === 'tokyo')!,
  WORLD_PLACES.find((p) => p.id === 'reykjavik')!,
  WORLD_PLACES.find((p) => p.id === 'ushuaia')!,
  WORLD_PLACES.find((p) => p.id === 'timbuktu')!,
];

export function searchOfflinePlaces(query: string, limit = 8): PlaceEntry[] {
  const cleaned = query
    .replace(/^>?\s*goto\s+/i, '')
    .split('/')[0]
    .trim()
    .toLowerCase();
  if (!cleaned) {
    return WORLD_PLACES.slice(0, limit);
  }

  const scored: { entry: PlaceEntry; score: number }[] = [];
  for (const entry of WORLD_PLACES) {
    const name = entry.name.toLowerCase();
    const country = entry.country.toLowerCase();
    const note = entry.note.toLowerCase();
    let score = 0;
    if (name === cleaned) score = 100;
    else if (name.startsWith(cleaned)) score = 80;
    else if (name.includes(cleaned)) score = 60;
    else if (country.startsWith(cleaned)) score = 45;
    else if (country.includes(cleaned)) score = 30;
    else if (note.includes(cleaned)) score = 15;

    if (score > 0) {
      scored.push({ entry, score });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.entry);
}

export function findNearestPlace(point: GeoPoint): PlaceEntry | null {
  let best: PlaceEntry | null = null;
  let bestDist = Infinity;
  for (const entry of WORLD_PLACES) {
    const dLat = entry.lat - point.lat;
    const dLng = entry.lng - point.lng;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < bestDist) {
      bestDist = distSq;
      best = entry;
    }
  }
  return best;
}

export async function resolveDestinationQuery(
  rawQuery: string,
  signal?: AbortSignal
): Promise<PlaceEntry[]> {
  const coords = parseCoordinateQuery(rawQuery);
  if (coords) {
    const nearest = findNearestPlace(coords);
    return [
      {
        id: `coord-${coords.lat.toFixed(4)}-${coords.lng.toFixed(4)}`,
        name: `COORD ${Math.abs(coords.lat).toFixed(2)}°${coords.lat >= 0 ? 'N' : 'S'} ${Math.abs(coords.lng).toFixed(2)}°${coords.lng >= 0 ? 'E' : 'W'}`,
        country: nearest ? `Near ${nearest.name}, ${nearest.country}` : 'Open Ocean / Direct Coordinate',
        region: 'Polar & Oceans',
        lat: coords.lat,
        lng: coords.lng,
        note: 'Direct geographic coordinate target.',
        recommendedZoom: 4.5,
      },
    ];
  }

  const offlineMatches = searchOfflinePlaces(rawQuery, 6);
  const queryTerm = rawQuery.replace(/^>?\s*goto\s+/i, '').split('/')[0].trim();
  if (!queryTerm) return offlineMatches;

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(
      queryTerm
    )}`;
    const res = await fetch(url, {
      signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return offlineMatches;
    const data = (await res.json()) as Array<{
      place_id: number;
      display_name: string;
      name?: string;
      lat: string;
      lon: string;
      type?: string;
    }>;

    const remoteMatches: PlaceEntry[] = data.map((item) => {
      const parts = item.display_name.split(',').map((s) => s.trim());
      const shortName = (item.name || parts[0] || queryTerm).toUpperCase();
      const country = parts[parts.length - 1] || item.type || 'Earth';
      return {
        id: `osm-${item.place_id}`,
        name: shortName,
        country,
        region: 'Polar & Oceans',
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        note: item.display_name,
        recommendedZoom: 5.5,
      };
    });

    const seen = new Set(remoteMatches.map((r) => `${r.name}:${r.lat.toFixed(2)}`));
    const merged = [...remoteMatches];
    for (const off of offlineMatches) {
      const key = `${off.name}:${off.lat.toFixed(2)}`;
      if (!seen.has(key)) merged.push(off);
    }
    return merged.slice(0, 8);
  } catch {
    return offlineMatches;
  }
}

export async function reverseGeocodePoint(
  point: GeoPoint,
  signal?: AbortSignal
): Promise<{ name: string; country: string }> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${point.lat.toFixed(
      5
    )}&lon=${point.lng.toFixed(5)}&zoom=8`;
    const res = await fetch(url, {
      signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error('Reverse lookup unavailable');
    const data = (await res.json()) as {
      name?: string;
      address?: {
        city?: string;
        town?: string;
        village?: string;
        state?: string;
        country?: string;
      };
    };
    const localName =
      data.name ||
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      data.address?.state;
    const country = data.address?.country || 'International Territory';
    if (localName) {
      return { name: localName.toUpperCase(), country };
    }
  } catch {
    // Graceful offline fallback below
  }

  const nearest = findNearestPlace(point);
  if (nearest) {
    return {
      name: `SECTOR ${Math.abs(point.lat).toFixed(1)}°${point.lat >= 0 ? 'N' : 'S'}`,
      country: `Near ${nearest.name}`,
    };
  }
  return {
    name: `POINT ${Math.abs(point.lat).toFixed(2)}°${point.lat >= 0 ? 'N' : 'S'}`,
    country: 'Earth Surface',
  };
}
