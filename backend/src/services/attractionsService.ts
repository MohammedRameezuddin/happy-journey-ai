import { getCityCoordinates } from './locationService';

const TOURISM_FILTER = 'attraction|museum|viewpoint|gallery|theme_park|zoo';

export async function getTopAttractions(city: string, limit = 12): Promise<string[]> {
  const coordinates = await getCityCoordinates(city);
  if (!coordinates) {
    return [];
  }

  const overpassQuery = `
    [out:json][timeout:25];
    (
      node["tourism"~"${TOURISM_FILTER}"](around:25000,${coordinates.lat},${coordinates.lon});
      way["tourism"~"${TOURISM_FILTER}"](around:25000,${coordinates.lat},${coordinates.lon});
      relation["tourism"~"${TOURISM_FILTER}"](around:25000,${coordinates.lat},${coordinates.lon});
      node["historic"](around:20000,${coordinates.lat},${coordinates.lon});
      way["historic"](around:20000,${coordinates.lat},${coordinates.lon});
    );
    out tags center 120;
  `;

  try {
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      },
      body: `data=${encodeURIComponent(overpassQuery)}`,
    });

    if (!response.ok) {
      return getWikipediaNearbyPlaces(coordinates.lat, coordinates.lon, limit);
    }

    const data = (await response.json()) as {
      elements?: Array<{ tags?: { name?: string } }>;
    };

    const names = (data.elements || [])
      .map((element) => element.tags?.name?.trim())
      .filter((name): name is string => typeof name === 'string' && name.length > 2)
      .filter((name) => !/unknown|unnamed|temple|park/i.test(name) || name.split(' ').length > 1);

    const unique: string[] = [];
    const seen = new Set<string>();
    for (const name of names) {
      const key = name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(name);
      }
      if (unique.length >= limit) {
        break;
      }
    }

    if (unique.length > 0) {
      return unique;
    }

    return getWikipediaNearbyPlaces(coordinates.lat, coordinates.lon, limit);
  } catch {
    return getWikipediaNearbyPlaces(coordinates.lat, coordinates.lon, limit);
  }
}

async function getWikipediaNearbyPlaces(lat: number, lon: number, limit: number): Promise<string[]> {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lon}&gsradius=10000&gslimit=${Math.min(limit, 50)}&format=json`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'happy-journey-ai/1.0',
      },
    });

    if (!response.ok) {
      return [];
    }

    const data = (await response.json()) as {
      query?: { geosearch?: Array<{ title?: string }> };
    };

    const items = data.query?.geosearch || [];
    const unique: string[] = [];
    const seen = new Set<string>();

    for (const item of items) {
      const name = (item.title || '').trim();
      if (!name || name.length < 3) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(name);
      if (unique.length >= limit) break;
    }

    return unique;
  } catch {
    return [];
  }
}
