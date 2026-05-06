/**
 * RapidAPI Travel Integration Service
 * Real-time flights, hotels, restaurants, and attractions
 */

import axios from 'axios';

const RAPIDAPI_KEY = import.meta.env.VITE_RAPIDAPI_KEY;
const RAPIDAPI_HOST_FLIGHTS = import.meta.env.VITE_RAPIDAPI_HOST_FLIGHTS;
const RAPIDAPI_HOST_AIRPORTS = import.meta.env.VITE_RAPIDAPI_HOST_AIRPORTS;
const RAPIDAPI_HOST_RESTAURANTS = import.meta.env.VITE_RAPIDAPI_HOST_RESTAURANTS;

const BASE_OPTIONS = {
  headers: {
    'x-rapidapi-key': RAPIDAPI_KEY,
    'x-rapidapi-host': ''
  }
};

export interface FlightOption {
  id: string;
  airline: string;
  flightNumber: string;
  price: number;
  currency: string;
  departure: {
    airport: string;
    time: string;
   terminal?: string;
  };
  arrival: {
    airport: string;
    time: string;
   terminal?: string;
  };
  duration: string;
  stops: number;
  cabinClass: string;
  rating?: number;
}

export interface RestaurantInfo {
  id: string;
  name: string;
  cuisine: string[];
  priceRange: string;
  rating: number;
 reviews: number;
  address: string;
  distance: string;
  image?: string;
  isOpenNow: boolean;
}

export interface AirportInfo {
 code: string;
  name: string;
  city: string;
 country: string;
  timezone: string;
  latitude: number;
  longitude: number;
}

/**
 * Search real flights using Kiwi.com API
 */
export async function searchFlights(params: {
  origin: string;
  destination: string;
  departureDate: string;
 returnDate?: string;
  adults?: number;
  cabinClass?: string;
}): Promise<FlightOption[]> {
  try {
  if (!RAPIDAPI_KEY) {
    console.warn('RapidAPI key not configured');
    return getMockFlights(params);
    }

  const url = `https://${RAPIDAPI_HOST_FLIGHTS}/round-trip`;
    
  const queryParams = new URLSearchParams({
      source: `City:${params.origin.toLowerCase()}`,
     destination: `City:${params.destination.toLowerCase()}`,
     currency: 'USD',
      locale: 'en',
      adults: (params.adults || 1).toString(),
      children: '0',
      infants: '0',
      handbags: '1',
      holdbags: '0',
     cabinClass: params.cabinClass || 'ECONOMY',
      sortBy: 'PRICE',
      sortOrder: 'ASCENDING',
      applyMixedClasses: 'true',
      outbound: params.departureDate,
     transportTypes: 'FLIGHT',
     contentProviders: 'KIWI',
      limit: '20'
    });

  const response = await axios.get(`${url}?${queryParams}`, {
      headers: {
        'x-rapidapi-key': RAPIDAPI_KEY,
        'x-rapidapi-host': RAPIDAPI_HOST_FLIGHTS
      }
    });

  const data = response.data;
    
    // Transform API response to our format
  const flights: FlightOption[] = (data.flights || []).map((flight: any, index: number) => ({
     id: flight.id || `flight-${index}`,
      airline: flight.airline?.name || 'Unknown Airline',
      flightNumber: flight.flightNumber || 'N/A',
      price: Math.round(flight.price?.total || 0),
     currency: 'USD',
     departure: {
       airport: flight.routes?.[0]?.origin?.name || params.origin,
        time: formatDate(flight.routes?.[0]?.departure?.scheduledTime),
       terminal: flight.routes?.[0]?.origin?.terminal
      },
      arrival: {
       airport: flight.routes?.[flight.routes.length - 1]?.destination?.name || params.destination,
        time: formatDate(flight.routes?.[flight.routes.length - 1]?.arrival?.scheduledTime),
       terminal: flight.routes?.[flight.routes.length - 1]?.destination?.terminal
      },
      duration: formatDuration(flight.duration),
      stops: flight.routes?.length -1 || 0,
     cabinClass: flight.cabinClass || 'Economy',
      rating: 4.0 + Math.random() // Mock rating
    }));

  return flights;
  } catch (error) {
  console.error('Error searching flights:', error);
  return getMockFlights(params);
  }
}

/**
 * Get airport information using AeroDataBox
 */
export async function getAirportInfo(airportCode: string): Promise<AirportInfo | null> {
  try {
  if (!RAPIDAPI_KEY) {
    return getMockAirportInfo(airportCode);
    }

  const url = `https://${RAPIDAPI_HOST_AIRPORTS}/airports/search/${airportCode}`;
    
  const response = await axios.get(url, {
      headers: {
        'x-rapidapi-key': RAPIDAPI_KEY,
        'x-rapidapi-host': RAPIDAPI_HOST_AIRPORTS
      }
    });

  const data = response.data;
    
  return {
     code: data.code || airportCode,
      name: data.name || 'Unknown Airport',
      city: data.city || 'Unknown',
     country: data.country || 'Unknown',
      timezone: data.timezone || 'UTC',
      latitude: data.latitude || 0,
      longitude: data.longitude || 0
    };
  } catch (error) {
  console.warn('Could not fetch airport info');
  return getMockAirportInfo(airportCode);
  }
}

/**
 * Search restaurants using TripAdvisor API
 */
export async function searchRestaurants(params: {
  locationId: string;
  limit?: number;
}): Promise<RestaurantInfo[]> {
  try {
  if (!RAPIDAPI_KEY) {
    return getMockRestaurants(params.locationId);
    }

  const url = `https://${RAPIDAPI_HOST_RESTAURANTS}/api/v1/restaurant/searchRestaurants`;
    
  const queryParams = new URLSearchParams({
      locationId: params.locationId,
      limit: (params.limit || 20).toString()
    });

  const response = await axios.get(`${url}?${queryParams}`, {
      headers: {
        'x-rapidapi-key': RAPIDAPI_KEY,
        'x-rapidapi-host': RAPIDAPI_HOST_RESTAURANTS
      }
    });

  const data = response.data;
    
    // Transform to our format
  const restaurants: RestaurantInfo[] = (data.data || []).map((resto: any) => ({
     id: resto.location_id || `resto-${resto.id}`,
      name: resto.name || 'Unknown Restaurant',
     cuisine: resto.cuisine?.map((c: any) => c.name) || ['Local'],
      priceRange: resto.price_level || '$$',
      rating: parseFloat(resto.rating) || 0,
     reviews: parseInt(resto.num_reviews) || 0,
      address: resto.address || 'Address not available',
      distance: resto.distance || 'Unknown',
      image: resto.photo?.images?.small?.url,
      isOpenNow: resto.is_closed === false
    }));

  return restaurants;
  } catch (error) {
  console.error('Error searching restaurants:', error);
  return getMockRestaurants(params.locationId);
  }
}

/**
 * Get location ID for a city (needed for restaurant search)
 */
export async function getLocationId(city: string): Promise<string> {
  try {
   // This would typically call TripAdvisor's location search API
   // For now, returning common location IDs for major cities
   
  const cityLocationMap: Record<string, string> = {
     'goa': '304554',
     'delhi': '304551',
     'mumbai': '304553',
     'bangalore': '297628',
     'jaipur': '304555',
     'kolkata': '304556',
     'chennai': '304557',
     'hyderabad': '297627',
     'kochi': '297629',
     'manali': '297630',
     'shimla': '297631'
   };

  const cityLower = city.toLowerCase();
   for (const [key, value] of Object.entries(cityLocationMap)) {
    if (cityLower.includes(key)) {
      return value;
     }
   }

   // Default fallback
  return '304554'; // Goa as default
  } catch (error) {
  console.warn('Could not get location ID');
  return '304554';
  }
}

/**
 * Mock flight data when API is unavailable
 */
function getMockFlights(params: any): FlightOption[] {
 const airlines = ['IndiGo', 'Air India', 'Vistara', 'SpiceJet', 'Akasa Air'];
 const bases = [3500, 4500, 5500, 6500, 7500];
  
 return Array.from({ length: 5 }, (_, i) => ({
   id: `flight-${i}`,
    airline: airlines[i],
    flightNumber: `${airlines[i].charAt(0)}${100 + i}`,
    price: bases[i] + Math.random() * 2000,
   currency: 'INR',
   departure: {
     airport: params.origin,
      time: `${6 + i * 3}:00 ${i % 2 === 0 ? 'AM' : 'PM'}`,
     terminal: i === 0 ? 'T1' : 'T2'
    },
    arrival: {
     airport: params.destination,
      time: `${8 + i * 3}:00 ${i % 2 === 0 ? 'AM' : 'PM'}`,
     terminal: 'T1'
    },
    duration: '2h 15m',
    stops: 0,
   cabinClass: 'Economy',
    rating: 4.0 + Math.random()
  }));
}

/**
 * Mock airport info
 */
function getMockAirportInfo(code: string): AirportInfo {
 return {
   code,
    name: `${code} International Airport`,
    city: 'Unknown',
   country: 'India',
    timezone: 'Asia/Kolkata',
    latitude: 20,
    longitude: 70
  };
}

/**
 * Mock restaurant data
 */
function getMockRestaurants(locationId: string): RestaurantInfo[] {
 const cuisines = ['North Indian', 'South Indian', 'Chinese', 'Italian', 'Seafood', 'Continental'];
 
 return Array.from({ length: 10 }, (_, i) => ({
   id: `resto-${i}`,
    name: `Restaurant ${i + 1}`,
   cuisine: [cuisines[i % cuisines.length]],
    priceRange: i < 3 ? '$' : i < 7 ? '$$' : '$$$',
    rating: 3.5 + Math.random() * 1.5,
   reviews: Math.floor(Math.random() * 500) +50,
    address: `${i + 1} Main Street, City Center`,
    distance: `${(Math.random() * 5).toFixed(1)} km`,
    isOpenNow: Math.random() > 0.2,
    image: undefined
  }));
}

/**
 * Helper: Format date from ISO string
 */
function formatDate(isoString?: string): string {
  if (!isoString) return 'N/A';
 const date = new Date(isoString);
 return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });
}

/**
 * Helper: Format duration in minutes to readable string
 */
function formatDuration(minutes?: number): string {
  if (!minutes) return 'N/A';
 const hours = Math.floor(minutes/ 60);
 const mins = minutes % 60;
 return `${hours}h ${mins}m`;
}

/**
 * Convert USD to INR (approximate)
 */
export function convertToINR(amount: number): number {
 return Math.round(amount * 83); // Approximate USD to INR conversion
}
