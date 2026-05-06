type Coordinates = { lat: number; lon: number };

const cityCoordinates: Record<string, Coordinates> = {
  delhi: { lat: 28.6139, lon: 77.209 },
  mumbai: { lat: 19.076, lon: 72.8777 },
  bangalore: { lat: 12.9716, lon: 77.5946 },
  bengaluru: { lat: 12.9716, lon: 77.5946 },
  chennai: { lat: 13.0827, lon: 80.2707 },
  kolkata: { lat: 22.5726, lon: 88.3639 },
  hyderabad: { lat: 17.385, lon: 78.4867 },
  pune: { lat: 18.5204, lon: 73.8567 },
  jaipur: { lat: 26.9124, lon: 75.7873 },
  goa: { lat: 15.2993, lon: 74.124 },
  ahmedabad: { lat: 23.0225, lon: 72.5714 },
  kochi: { lat: 9.9312, lon: 76.2673 },
  chandigarh: { lat: 30.7333, lon: 76.7794 },
  lucknow: { lat: 26.8467, lon: 80.9462 },
  varanasi: { lat: 25.3176, lon: 82.9739 },
  manali: { lat: 32.2432, lon: 77.1892 },
  shimla: { lat: 31.1048, lon: 77.1734 },
  rishikesh: { lat: 30.0869, lon: 78.2676 },
  udaipur: { lat: 24.5854, lon: 73.7125 },
  amritsar: { lat: 31.634, lon: 74.8723 },
};

export async function getDistanceBetweenCitiesKm(fromCity: string, toCity: string): Promise<number> {
  const [from, to] = await Promise.all([
    getCityCoordinates(fromCity),
    getCityCoordinates(toCity),
  ]);

  if (!from || !to) {
    return 500;
  }

  return Math.max(80, Math.round(haversine(from.lat, from.lon, to.lat, to.lon)));
}

export async function getCityCoordinates(city: string): Promise<Coordinates | null> {
  const staticCoords = findCoordinates(city);
  if (staticCoords) {
    return staticCoords;
  }

  const onlineCoords = await fetchCoordinatesFromNominatim(city);
  if (onlineCoords) {
    return onlineCoords;
  }

  return null;
}

function findCoordinates(city: string): Coordinates | null {
  const normalized = city.toLowerCase().trim();
  if (cityCoordinates[normalized]) {
    return cityCoordinates[normalized];
  }

  const fuzzyMatch = Object.entries(cityCoordinates).find(([name]) => normalized.includes(name));
  return fuzzyMatch ? fuzzyMatch[1] : null;
}

async function fetchCoordinatesFromNominatim(city: string): Promise<Coordinates | null> {
  try {
    const query = encodeURIComponent(city.trim());
    const url = `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'happy-journey-ai/1.0',
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as Array<{ lat?: string; lon?: string }>;
    if (!Array.isArray(data) || data.length === 0) {
      return null;
    }

    const lat = Number(data[0].lat);
    const lon = Number(data[0].lon);
    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      return null;
    }

    return { lat, lon };
  } catch {
    return null;
  }
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
    + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2))
    * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function toRadians(value: number): number {
  return value * (Math.PI / 180);
}
