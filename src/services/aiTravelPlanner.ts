// Note: OpenAI API calls have been moved to the backend

export interface ItineraryDay {
  day: number;
  theme: string;
  activities: Activity[];
}

export interface Activity {
  time: string;
  activity: string;
  icon: string;
  transport: string;
  cost: string;
  location?: string;
  description?: string;
}

export interface TransportOption {
  id: string;
  mode: 'flight' | 'train' | 'bus' | 'cab';
  provider: string;
  price: number;
  duration: string;
  departure: string;
  arrival: string;
  rating: number;
  details: string;
}

export interface HotelOption {
  id: string;
  name: string;
  category: string;
  pricePerNight: number;
  rating: number;
  amenities: string[];
  location: string;
  distanceFromCenter: string;
  tag?: string;
}

export interface AttractionCard {
  name: string;
  category: string;
  ticket: string;
  ticketNum: number;
  duration: string;
  rating: number;
  timing: string;
  closedDay: string;
  localTransport: string;
  bestTime: string;
  icon: string;
}

export interface TripPlan {
  transportOptions: TransportOption[];
  hotelOptions: HotelOption[];
  itinerary: ItineraryDay[];
  attractions?: AttractionCard[];
  estimatedBudget: {
    transport: number;
    hotels: number;
    food: number;
    activities: number;
    total: number;
  };
}

export async function generateTripPlan(params: {
  fromCity: string;
  toCity: string;
  days: number;
  travelMode: string;
  tripType: string;
  budget: string;
}): Promise<TripPlan> {
  try {
    const configuredBase = import.meta.env.VITE_API_BASE_URL;
    const baseUrls = configuredBase
      ? [configuredBase]
      : ['http://localhost:5000', 'http://localhost:5001'];

    let lastError: unknown = null;
    for (const API_BASE_URL of baseUrls) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);

        const response = await fetch(`${API_BASE_URL}/api/ai/generate-trip`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(params),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`Backend error from ${API_BASE_URL}: ${response.status}`);
        }

        const plan = await response.json();
        console.log(`AI Plan generated successfully via ${API_BASE_URL}`);
        return plan as TripPlan;
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError || new Error('All backend endpoints failed');
  } catch (error) {
    console.warn('Backend AI failed, using smart mock generator:', error);
    // Fallback to smart mock data generator
    try {
      const mockPlan = generateSmartMockPlan(params);
      console.log('Mock plan generated successfully');
      return mockPlan;
    } catch (mockError) {
      console.error('Mock generator also failed:', mockError);
      // Return a minimal valid plan
      return createMinimalPlan(params);
    }
  }
}

export async function fetchCityAttractions(city: string): Promise<AttractionCard[]> {
  const configuredBase = import.meta.env.VITE_API_BASE_URL;
  const baseUrls = configuredBase
    ? [configuredBase]
    : ['http://localhost:5000', 'http://localhost:5001'];

  let lastError: unknown = null;
  for (const API_BASE_URL of baseUrls) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(`${API_BASE_URL}/api/ai/attractions?city=${encodeURIComponent(city)}`, {
        method: 'GET',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Attractions API error from ${API_BASE_URL}: ${response.status}`);
      }

      const data = await response.json() as { attractions?: AttractionCard[] };
      return Array.isArray(data.attractions) ? data.attractions : [];
    } catch (err) {
      lastError = err;
    }
  }

  console.warn('Attractions API failed:', lastError);
  return [];
}

/**
 * Create a minimal valid plan as last resort fallback
 */
function createMinimalPlan(params: {
  fromCity: string;
  toCity: string;
  days: number;
  travelMode: string;
  tripType: string;
  budget: string;
}): TripPlan {
  console.log('Creating minimal fallback plan');
  return {
    transportOptions: [],
    hotelOptions: [],
    itinerary: [],
    estimatedBudget: {
      transport: 0,
      hotels: 0,
      food: 0,
      activities: 0,
      total: 0
    }
  };
}

/**
 * Build a detailed prompt for the AI to generate trip plans
 */
function buildTripPlanningPrompt(params: {
  fromCity: string;
  toCity: string;
  days: number;
  travelMode: string;
  tripType: string;
  budget: string;
}): string {
  const budgetLabels: Record<string, string> = {
    bronze: 'budget-friendly (₹500-1500/night for hotels, ₹300-800/day for food)',
    gold: 'comfortable mid-range (₹2000-5000/night for hotels, ₹800-1500/day for food)',
    platinum: 'premium luxury (₹6000+/night for hotels, ₹2000+/day for food)'
  };

  const tripTypeLabels: Record<string, string> = {
    family: 'family-friendly activities suitable for all ages',
    solo: 'safe and engaging solo traveler experiences',
    friends: 'fun and adventurous activities for groups',
    couple: 'romantic and intimate experiences for couples'
  };

  return `Create a complete ${params.days}-day trip plan from ${params.fromCity} to ${params.toCity}.

Travel Preferences:
- Travel Mode: ${params.travelMode === 'any' ? 'Open to all modes' : params.travelMode}
- Trip Type: ${tripTypeLabels[params.tripType] || 'general travel'}
- Budget Level: ${budgetLabels[params.budget] || 'mid-range'}

Generate a JSON response with this exact structure:
{
  "transportOptions": [
    {
      "id": "f1",
      "mode": "flight|train|bus|cab",
      "provider": "Airline/Train/Bus name",
      "price": 4500,
      "duration": "2h 15m",
      "departure": "06:30 AM",
      "arrival": "08:45 AM",
      "rating": 4.2,
      "details": "Class/type info"
    }
  ],
  "hotelOptions": [
    {
      "id": "h1",
      "name": "Hotel name",
      "category": "3-star, 4-star, etc",
      "pricePerNight": 2500,
      "rating": 4.3,
      "amenities": ["WiFi", "AC", "Pool"],
      "location": "Area name in ${params.toCity}",
      "distanceFromCenter": "2.5 km",
      "tag": "Popular or Best Value"
    }
  ],
  "itinerary": [
    {
      "day": 1,
      "theme": "Day theme like 'Arrival & Heritage'",
      "activities": [
        {
          "time": "09:00 AM",
          "activity": "Specific activity name",
          "icon": "emoji",
          "transport": "Auto ₹80",
          "cost": "₹280",
          "location": "Specific place in ${params.toCity}",
          "description": "Brief description"
        }
      ]
    }
  ],
  "estimatedBudget": {
    "transport": 4500,
    "hotels": 7500,
    "food": 3000,
    "activities": 2000,
    "total": 17000
  }
}

Important Guidelines:
1. Research real attractions, hotels, and transport options in ${params.toCity}
2. Provide realistic prices based on ${params.budget} budget level
3. Consider opening hours and logical sequencing of activities
4. Include mix of popular tourist spots and hidden gems
5. Account for travel time between locations
6. Suggest authentic local food experiences
7. Include free/low-cost activities alongside paid ones
8. Make it ${params.tripType}-appropriate`;
}

/**
 * Smart mock data generator as fallback (when API is unavailable)
 * Generates location-aware data based on city names and distance
 */
export function generateSmartMockPlan(params: {
  fromCity: string;
  toCity: string;
  days: number;
  travelMode: string;
  tripType: string;
  budget: string;
  distanceKm?: number;
}): TripPlan {
  const cityData = getCitySpecificData(params.toCity);
  const budgetMultipliers: Record<string, number> = {
    bronze: 0.6,
    gold: 1.0,
    platinum: 2.5
  };
  const multiplier = budgetMultipliers[params.budget] || 1.0;
  const distanceKm = params.distanceKm || 500;

  // Generate transport options based on distance
  const transportOptions = generateTransportOptions(
    params.fromCity,
    params.toCity,
    params.travelMode,
    multiplier,
    distanceKm
  );

  // Generate hotel options
  const hotelOptions = generateHotelOptions(
    params.toCity,
    params.days,
    params.budget,
    cityData,
    multiplier
  );

  // Generate day-wise itinerary
  const itinerary = generateItinerary(
    params.toCity,
    params.days,
    params.tripType,
    cityData,
    multiplier
  );

  // Calculate estimated budget with distance-based transport
  const avgHotelPrice = hotelOptions[0]?.pricePerNight || 2500;
  const avgTransportPrice = transportOptions[0]?.price || calculateDistanceTransportCost(distanceKm, params.travelMode, multiplier);
  const nights = Math.max(1, params.days - 1);

  return {
    transportOptions,
    hotelOptions,
    itinerary,
    estimatedBudget: {
      transport: avgTransportPrice,
      hotels: avgHotelPrice * nights,
      food: params.days * 800 * multiplier,
      activities: params.days * 500 * multiplier,
      total: avgTransportPrice + (avgHotelPrice * nights) +
        (params.days * 800 * multiplier) + (params.days * 500 * multiplier)
    }
  };
}

/**
 * Calculate transport cost based on distance for fallback
 */
function calculateDistanceTransportCost(
  distanceKm: number,
  travelMode: string,
  multiplier: number
): number {
  const costPerKm: Record<string, number> = {
    flight: 8,
    train: 2.5,
    bus: 2,
    cab: 12,
    any: 4
  };
  return Math.round(distanceKm * (costPerKm[travelMode] || costPerKm.any) * multiplier);
}

/**
 * Get city-specific attractions and characteristics
 */
function getCitySpecificData(city: string): { attractions: string[]; characteristics: string } {
  const cityLower = city.toLowerCase();

  const cityDatabase: Record<string, string[]> = {
    'goa': ['Baga Beach', 'Fort Aguada', 'Old Goa Churches', 'Dudhsagar Falls', 'Anjuna Market'],
    'jaipur': ['Amber Fort', 'Hawa Mahal', 'City Palace', 'Jantar Mantar', 'Nahargarh Fort'],
    'kerala': ['Munnar Tea Gardens', 'Alleppey Backwaters', 'Kochi Fort', 'Wayanad Hills', 'Periyar Wildlife'],
    'manali': ['Hadimba Temple', 'Solang Valley', 'Rohtang Pass', 'Old Manali', 'Beas River'],
    'kasol': ['Parvati Valley', 'Manikaran Sahib', 'Chalal Village', 'Kheerganga', 'Tosh Village'],
    'dharamshala': ['Dalai Lama Temple', 'Triund Trek', 'McLeod Ganj', 'Bhagsu Falls', 'Cricket Stadium'],
    'rishikesh': ['Laxman Jhula', 'Ram Jhula', 'Ganga Aarti', 'Beatles Ashram', 'Neer Garh Falls'],
    'shimla': ['The Ridge', 'Mall Road', 'Jakhu Temple', 'Christ Church', 'Kufri Hills'],
    'darjeeling': ['Tiger Hill', 'Batasia Loop', 'Peace Pagoda', 'Tea Gardens', 'Himalayan Railway'],
    'mysore': ['Mysore Palace', 'Brindavan Gardens', 'Chamundi Hills', 'St Philomena Cathedral', 'Zoo'],
    'udaipur': ['City Palace', 'Lake Pichola', 'Jag Mandir', 'Monsoon Palace', 'Jagdish Temple'],
    'jodhpur': ['Mehrangarh Fort', 'Umaid Bhawan', 'Blue City', 'Clock Tower', 'Jaswant Thada'],
    'varanasi': ['Dashashwamedh Ghat', 'Sarnath', 'Kashi Vishwanath', 'Ganga Aarti', 'Banaras Hindu University'],
    'amritsar': ['Golden Temple', 'Wagah Border', 'Jallianwala Bagh', 'Akal Takht', 'Partition Museum'],
    'ladakh': ['Pangong Lake', 'Nubra Valley', 'Leh Palace', 'Shanti Stupa', 'Khardung La'],
    'spiti': ['Key Monastery', 'Chandratal Lake', 'Dhankar Gompa', 'Pin Valley', 'Kunzum Pass'],
    'gangtok': ['Tsomgo Lake', 'Rumtek Monastery', 'MG Marg', 'Banjhakri Falls', 'Himalayan Zoo'],
    'coorg': ['Abbey Falls', 'Raja Seat', 'Dubare Elephant Camp', 'Namdroling Monastery', 'Coffee Plantations']
  };

  // Find matching city
  for (const [key, attractions] of Object.entries(cityDatabase)) {
    if (cityLower.includes(key)) {
      return {
        attractions,
        characteristics: `${key.charAt(0).toUpperCase() + key.slice(1)} - Popular tourist destination`
      };
    }
  }

  // Default generic attractions for unknown cities
  return {
    attractions: [
      `City Center`,
      `Local Museum`,
      `Main Market Area`,
      `Historical Landmark`,
      `Nature Park`,
      `Cultural Center`,
      `Local Food Street`,
      `Scenic Viewpoint`
    ],
    characteristics: `${city} - Exploring hidden gems`
  };
}

/**
 * Generate realistic transport options based on distance
 */
function generateTransportOptions(
  fromCity: string,
  toCity: string,
  travelMode: string,
  multiplier: number,
  distanceKm: number = 500
): TransportOption[] {
  const options: TransportOption[] = [];
  const useModes = travelMode === 'any'
    ? ['flight', 'train', 'bus', 'cab']
    : [travelMode];

  let idCounter = 1;

  if (useModes.includes('flight')) {
    const flightPrice = Math.round(distanceKm * 8 * multiplier);
    options.push(
      {
        id: `f${idCounter++}`,
        mode: 'flight',
        provider: 'IndiGo',
        price: flightPrice,
        duration: `${Math.round(distanceKm / 500 * 60)}m`,
        departure: '06:30 AM',
        arrival: '08:45 AM',
        rating: 4.2,
        details: 'Economy'
      },
      {
        id: `f${idCounter++}`,
        mode: 'flight',
        provider: 'Air India',
        price: Math.round(flightPrice * 1.2),
        duration: `${Math.round(distanceKm / 500 * 60 + 10)}m`,
        departure: '09:00 AM',
        arrival: '11:10 AM',
        rating: 3.9,
        details: 'Economy'
      }
    );
  }

  if (useModes.includes('train')) {
    const trainPrice = Math.round(distanceKm * 2.5 * multiplier);
    const trainDuration = Math.round(distanceKm / 80);
    options.push(
      {
        id: `t${idCounter++}`,
        mode: 'train',
        provider: 'Rajdhani Express',
        price: trainPrice,
        duration: `${trainDuration}h 30m`,
        departure: '04:25 PM',
        arrival: '12:55 AM+1',
        rating: 4.3,
        details: '3AC Class'
      },
      {
        id: `t${idCounter++}`,
        mode: 'train',
        provider: 'Shatabdi Express',
        price: Math.round(trainPrice * 1.4),
        duration: `${trainDuration - 1}h 45m`,
        departure: '06:00 AM',
        arrival: '01:45 PM',
        rating: 4.6,
        details: 'Chair Car'
      }
    );
  }

  if (useModes.includes('bus')) {
    const busPrice = Math.round(distanceKm * 2 * multiplier);
    const busDuration = Math.round(distanceKm / 60);
    options.push(
      {
        id: `b${idCounter++}`,
        mode: 'bus',
        provider: 'VRL Travels',
        price: busPrice,
        duration: `${busDuration}h`,
        departure: '09:00 PM',
        arrival: '07:00 AM+1',
        rating: 4.1,
        details: 'Volvo AC Sleeper'
      }
    );
  }

  if (useModes.includes('cab')) {
    const cabPrice = Math.round(distanceKm * 12 * multiplier);
    const cabDuration = Math.round(distanceKm / 60);
    options.push(
      {
        id: `c${idCounter++}`,
        mode: 'cab',
        provider: 'Ola Outstation',
        price: cabPrice,
        duration: `${cabDuration}h`,
        departure: 'Flexible',
        arrival: `~${cabDuration}h later`,
        rating: 4.0,
        details: 'AC Sedan'
      }
    );
  }

  return options;
}

/**
 * Generate hotel options based on budget and location
 */
function generateHotelOptions(
  toCity: string,
  days: number,
  budget: string,
  cityData: { attractions: string[]; characteristics: string },
  multiplier: number
): HotelOption[] {
  const hotels: HotelOption[] = [
    {
      id: 'h1',
      name: `Budget Inn ${toCity}`,
      category: 'Budget Hotel',
      pricePerNight: Math.round(800 * multiplier),
      rating: 3.8,
      amenities: ['WiFi', 'AC', 'TV'],
      location: 'Near City Center',
      distanceFromCenter: '1.5 km',
      tag: 'Budget Pick'
    },
    {
      id: 'h2',
      name: `Comfort Stay ${toCity}`,
      category: '3-Star Hotel',
      pricePerNight: Math.round(2200 * multiplier),
      rating: 4.2,
      amenities: ['WiFi', 'AC', 'Pool', 'Restaurant'],
      location: 'Tourist District',
      distanceFromCenter: '2.0 km',
      tag: 'Popular Choice'
    },
    {
      id: 'h3',
      name: `Grand ${toCity} Resort`,
      category: '4-Star Hotel',
      pricePerNight: Math.round(4500 * multiplier),
      rating: 4.5,
      amenities: ['WiFi', 'AC', 'Pool', 'Spa', 'Restaurant', 'Gym'],
      location: 'Premium Area',
      distanceFromCenter: '3.5 km',
      tag: 'Best Rated'
    }
  ];

  if (budget === 'platinum') {
    hotels.push({
      id: 'h4',
      name: `Luxury Palace ${toCity}`,
      category: '5-Star Hotel',
      pricePerNight: Math.round(9000 * multiplier),
      rating: 4.8,
      amenities: ['WiFi', 'AC', 'Infinity Pool', 'Spa', 'Fine Dining', 'Butler'],
      location: 'Exclusive District',
      distanceFromCenter: '5.0 km',
      tag: 'Ultra Luxury'
    });
  }

  return hotels;
}

/**
 * Generate day-by-day itinerary
 */
function generateItinerary(
  toCity: string,
  days: number,
  tripType: string,
  cityData: { attractions: string[]; characteristics: string },
  multiplier: number = 1.0
): { day: number; theme: string; activities: Activity[] }[] {
  const itinerary: { day: number; theme: string; activities: Activity[] }[] = [];

  const themes = [
    'Arrival & Exploration',
    'Cultural Immersion',
    'Adventure & Nature',
    'Local Experiences',
    'Hidden Gems',
    'Relaxation & Departure'
  ];

  for (let day = 1; day <= Math.min(days, 6); day++) {
    const dayActivities: Activity[] = [];

    // Morning activity
    dayActivities.push({
      time: '08:00 AM',
      activity: cityData.attractions[(day - 1) % cityData.attractions.length],
      icon: ['🏰', '🕌', '🏞️', '🏛️', '🌳', '🏖️'][day % 6],
      transport: 'Auto ₹60',
      cost: '₹200',
      location: toCity,
      description: 'Morning exploration'
    });

    // Lunch
    dayActivities.push({
      time: '12:30 PM',
      activity: 'Local Cuisine Experience',
      icon: '🍽️',
      transport: 'Walking',
      cost: '₹400',
      location: 'Nearby restaurant',
      description: 'Authentic local food'
    });

    // Afternoon activity
    dayActivities.push({
      time: '02:30 PM',
      activity: cityData.attractions[day % cityData.attractions.length],
      icon: ['📸', '🛕', '⛰️', '🏺', '🦋', '🌅'][day % 6],
      transport: 'Cab ₹120',
      cost: '₹350',
      location: toCity,
      description: 'Afternoon sightseeing'
    });

    // Evening activity
    dayActivities.push({
      time: '05:30 PM',
      activity: tripType === 'couple' ? 'Sunset Viewpoint' :
        tripType === 'family' ? 'Park & Recreation' :
          tripType === 'friends' ? 'Adventure Activity' : 'Local Market',
      icon: '🌅',
      transport: 'Auto ₹50',
      cost: '₹150',
      location: toCity,
      description: 'Evening relaxation'
    });

    // Dinner
    dayActivities.push({
      time: '08:00 PM',
      activity: 'Dinner at Local Restaurant',
      icon: '🍛',
      transport: 'Auto ₹60',
      cost: '₹500',
      location: 'City Center',
      description: 'Traditional dinner'
    });

    itinerary.push({
      day,
      theme: themes[(day - 1) % themes.length],
      activities: dayActivities
    });
  }

  return itinerary;
}
