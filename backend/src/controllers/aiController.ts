import { Request, Response } from 'express';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod';
import { getDistanceBetweenCitiesKm } from '../services/locationService';
import { getTopAttractions } from '../services/attractionsService';

const requestSchema = z.object({
  fromCity: z.string().trim().min(2).max(80),
  toCity: z.string().trim().min(2).max(80),
  days: z.number().int().min(1).max(14),
  travelMode: z.enum(['any', 'flight', 'train', 'bus', 'cab', 'car']),
  tripType: z.enum(['family', 'solo', 'friends', 'couple']),
  budget: z.enum(['bronze', 'gold', 'platinum']),
});

type TripRequest = z.infer<typeof requestSchema>;
type Provider = 'free' | 'gemini' | 'openai' | 'huggingface';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || '' });
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

export const generateTrip = async (req: Request, res: Response) => {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid request data',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  const params = sanitizeInput(parsed.data);
  if (params.fromCity.toLowerCase() === params.toCity.toLowerCase()) {
    return res.status(400).json({ error: 'Departure and destination must be different cities' });
  }

  const preferredProvider = ((process.env.AI_PROVIDER || 'free').toLowerCase() as Provider);
  const [distanceKm, liveAttractions] = await Promise.all([
    getDistanceBetweenCitiesKm(params.fromCity, params.toCity),
    getTopAttractions(params.toCity, 12),
  ]);

  try {
    const plan = await generatePlanWithFallbacks(params, preferredProvider, distanceKm, liveAttractions);
    return res.status(200).json(normalizeTripPlan(plan, params, distanceKm, liveAttractions));
  } catch (error) {
    console.error('AI generation failed, using free fallback:', error);
    return res.status(200).json(generateFreeTripPlan(params, distanceKm, liveAttractions));
  }
};

export const getAttractions = async (req: Request, res: Response) => {
  const city = String(req.query.city || '').trim();
  if (!city) {
    return res.status(400).json({ error: 'city query parameter is required' });
  }

  try {
    const names = await getTopAttractions(city, 12);
    const attractions = buildAttractionsForPlan(city, names);
    return res.status(200).json({ city, attractions });
  } catch (error) {
    console.error('Failed to fetch attractions:', error);
    return res.status(500).json({ error: 'Failed to fetch attractions' });
  }
};

async function generatePlanWithFallbacks(
  params: TripRequest,
  preferredProvider: Provider,
  distanceKm: number,
  liveAttractions: string[]
): Promise<unknown> {
  const providerOrder: Provider[] = [preferredProvider, 'gemini', 'openai', 'huggingface', 'free'];
  const uniqueOrder = [...new Set(providerOrder)];

  for (const provider of uniqueOrder) {
    try {
      if (provider === 'free') {
        return generateFreeTripPlan(params, distanceKm, liveAttractions);
      }

      const prompt = buildTripPlanningPrompt(params, liveAttractions);
      const content = await generateProviderContent(provider, prompt);
      if (!content) {
        throw new Error(`Empty response from ${provider}`);
      }

      const maybeJson = extractJsonObject(content);
      if (!maybeJson) {
        throw new Error(`Invalid JSON from ${provider}`);
      }

      return JSON.parse(maybeJson);
    } catch (err) {
      console.warn(`Provider ${provider} failed:`, err instanceof Error ? err.message : err);
    }
  }

  return generateFreeTripPlan(params, distanceKm, liveAttractions);
}

async function generateProviderContent(provider: Provider, prompt: string): Promise<string> {
  if (provider === 'gemini') {
    if (!genAI) {
      throw new Error('Gemini key missing');
    }
    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-1.5-flash' });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  }

  if (provider === 'openai') {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI key missing');
    }
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are a travel planner. Return strict JSON only matching the requested schema. Use realistic INR prices.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.6,
      max_tokens: 2500,
    });

    return response.choices[0]?.message?.content || '';
  }

  if (provider === 'huggingface') {
    const model = process.env.HUGGINGFACE_MODEL || 'google/flan-t5-large';
    const token = process.env.HUGGINGFACE_API_KEY;
    const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        inputs: `${prompt}\n\nReturn valid JSON only.`,
        parameters: {
          max_new_tokens: 1200,
          temperature: 0.4,
          return_full_text: false,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Hugging Face HTTP ${response.status}`);
    }

    const data = (await response.json()) as Array<{ generated_text?: string }> | { generated_text?: string };
    if (Array.isArray(data)) {
      return data[0]?.generated_text || '';
    }
    return data.generated_text || '';
  }

  throw new Error(`Unsupported provider: ${provider}`);
}

function sanitizeInput(data: TripRequest): TripRequest {
  return {
    ...data,
    fromCity: sanitizeCity(data.fromCity),
    toCity: sanitizeCity(data.toCity),
    travelMode: data.travelMode === 'car' ? 'cab' : data.travelMode,
  };
}

function sanitizeCity(value: string): string {
  return value.replace(/[^a-zA-Z\s.-]/g, '').replace(/\s+/g, ' ').trim();
}

function extractJsonObject(raw: string): string | null {
  const text = raw.trim();

  if (text.startsWith('```')) {
    const cleaned = text
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '');
    const parsed = tryExtractBalancedJson(cleaned);
    if (parsed) return parsed;
  }

  const direct = tryExtractBalancedJson(text);
  if (direct) return direct;

  return null;
}

function tryExtractBalancedJson(text: string): string | null {
  const start = text.indexOf('{');
  if (start < 0) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }

    if (ch === '{') depth += 1;
    if (ch === '}') depth -= 1;

    if (depth === 0) {
      return text.slice(start, i + 1);
    }
  }

  return null;
}

function normalizeTripPlan(plan: unknown, params: TripRequest, distanceKm: number, liveAttractions: string[]) {
  const safe = (plan && typeof plan === 'object') ? (plan as Record<string, unknown>) : {};

  const transportOptions = Array.isArray(safe.transportOptions) ? safe.transportOptions : [];
  const hotelOptions = Array.isArray(safe.hotelOptions) ? safe.hotelOptions : [];
  const itinerary = Array.isArray(safe.itinerary) ? safe.itinerary : [];

  const normalizedTransport = transportOptions.map((item, idx) => {
    const t = (item && typeof item === 'object') ? (item as Record<string, unknown>) : {};
    const mode = normalizeMode(String(t.mode || 'bus'));
    const price = Math.max(0, Number(t.price) || estimateTransportPrice(distanceKm, mode));
    return {
      id: String(t.id || `${mode}-${idx + 1}`),
      mode,
      provider: String(t.provider || 'Recommended Option'),
      price: Math.round(price),
      duration: String(t.duration || estimateDuration(mode, distanceKm)),
      departure: String(t.departure || 'Flexible'),
      arrival: String(t.arrival || 'TBD'),
      rating: Number(t.rating) || 4.1,
      details: String(t.details || 'Standard'),
    };
  });

  const normalizedHotels = hotelOptions.map((item, idx) => {
    const h = (item && typeof item === 'object') ? (item as Record<string, unknown>) : {};
    const fallbackPrice = getHotelPriceByBudget(params.budget);
    return {
      id: String(h.id || `h${idx + 1}`),
      name: String(h.name || `Comfort Stay ${idx + 1}`),
      category: String(h.category || 'Hotel'),
      pricePerNight: Math.round(Number(h.pricePerNight) || fallbackPrice),
      rating: Number(h.rating) || 4.0,
      amenities: Array.isArray(h.amenities) && h.amenities.length > 0
        ? h.amenities.map((a) => String(a))
        : ['WiFi', 'AC', 'Breakfast'],
      location: String(h.location || 'City Center'),
      distanceFromCenter: String(h.distanceFromCenter || '2.0 km'),
      tag: String(h.tag || ''),
    };
  });

  const normalizedItinerary = itinerary.map((item, idx) => {
    const d = (item && typeof item === 'object') ? (item as Record<string, unknown>) : {};
    const activitiesRaw = Array.isArray(d.activities) ? d.activities : [];
    return {
      day: Number(d.day) || idx + 1,
      theme: String(d.theme || `Day ${idx + 1} Highlights`),
      activities: activitiesRaw.map((act) => {
        const a = (act && typeof act === 'object') ? (act as Record<string, unknown>) : {};
        return {
          time: String(a.time || '09:00 AM'),
          activity: String(a.activity || 'Explore local attractions'),
          icon: String(a.icon || '📍'),
          transport: String(a.transport || 'Local transport'),
          cost: String(a.cost || '₹0'),
          location: a.location ? String(a.location) : undefined,
          description: a.description ? String(a.description) : undefined,
        };
      }),
    };
  });

  const fallback = generateFreeTripPlan(params, distanceKm, liveAttractions);
  const itineraryByDays = Array.from({ length: params.days }).map((_, index) => {
    const source = normalizedItinerary[index] || fallback.itinerary[index];
    return {
      day: index + 1,
      theme: source?.theme || `Day ${index + 1} Highlights`,
      activities: source?.activities || fallback.itinerary[Math.min(index, fallback.itinerary.length - 1)].activities,
    };
  });

  return {
    transportOptions: normalizedTransport.length > 0 ? normalizedTransport : fallback.transportOptions,
    hotelOptions: normalizedHotels.length > 0 ? normalizedHotels : fallback.hotelOptions,
    itinerary: itineraryByDays,
    attractions: buildAttractionsForPlan(params.toCity, liveAttractions),
    estimatedBudget: computeBudget(
      params,
      normalizedTransport.length > 0 ? normalizedTransport[0].price : fallback.transportOptions[0].price,
      normalizedHotels.length > 0 ? normalizedHotels[0].pricePerNight : fallback.hotelOptions[0].pricePerNight,
      distanceKm
    ),
  };
}

function generateFreeTripPlan(params: TripRequest, distanceKm: number, liveAttractions: string[]) {
  const cityProfile = getCityProfile(params.toCity);
  const modes: Array<'flight' | 'train' | 'bus' | 'cab'> = params.travelMode === 'any'
    ? ['train', 'bus', 'flight', 'cab']
    : [normalizeMode(params.travelMode), 'train', 'bus', 'cab', 'flight'];

  const uniqueModes = [...new Set(modes)] as Array<'flight' | 'train' | 'bus' | 'cab'>;
  const transportOptions = uniqueModes.slice(0, 4).map((mode, idx) => {
    const price = estimateTransportPrice(distanceKm, mode);
    return {
      id: `${mode}-${idx + 1}`,
      mode,
      provider: transportProvider(mode),
      price,
      duration: estimateDuration(mode, distanceKm),
      departure: idx === 0 ? '06:30 AM' : idx === 1 ? '09:15 AM' : idx === 2 ? '02:00 PM' : 'Flexible',
      arrival: idx === 3 ? 'As per route' : 'As scheduled',
      rating: 4.0 + (idx * 0.2),
      details: mode === 'flight' ? 'Economy' : mode === 'train' ? '3AC/CC' : mode === 'bus' ? 'AC Sleeper' : 'Sedan',
    };
  });

  const hotelBase = getHotelPriceByBudget(params.budget);
  const hotelOptions = [
    {
      id: 'h1',
      name: `${params.toCity} ${cityProfile.hotelAreas[0]} Stay`,
      category: params.budget === 'platinum' ? '5-Star' : params.budget === 'gold' ? '4-Star' : '3-Star',
      pricePerNight: hotelBase,
      rating: 4.2,
      amenities: ['WiFi', 'AC', 'Breakfast'],
      location: cityProfile.hotelAreas[0],
      distanceFromCenter: '1.5 km',
      tag: 'Best Value',
    },
    {
      id: 'h2',
      name: `${params.toCity} ${cityProfile.hotelAreas[1]} Suites`,
      category: params.budget === 'platinum' ? 'Luxury Boutique' : 'Comfort Hotel',
      pricePerNight: Math.round(hotelBase * 1.3),
      rating: 4.5,
      amenities: ['WiFi', 'AC', 'Breakfast', 'Restaurant'],
      location: cityProfile.hotelAreas[1],
      distanceFromCenter: '2.8 km',
      tag: 'Popular',
    },
  ];

  const itinerary = buildCityAwareItinerary(params, cityProfile, liveAttractions);

  return {
    transportOptions,
    hotelOptions,
    itinerary,
    attractions: buildAttractionsForPlan(params.toCity, liveAttractions),
    estimatedBudget: computeBudget(params, transportOptions[0].price, hotelOptions[0].pricePerNight, distanceKm),
  };
}

function computeBudget(params: TripRequest, oneWayTransport: number, hotelPricePerNight: number, distanceKm: number) {
  const nights = Math.max(1, params.days - 1);
  const budgetFactor = params.budget === 'bronze' ? 0.7 : params.budget === 'platinum' ? 2.1 : 1;
  const food = Math.round(params.days * 800 * budgetFactor);
  const activities = Math.round(params.days * 550 * budgetFactor);
  const transport = Math.round(oneWayTransport * 2);
  const hotels = Math.round(hotelPricePerNight * nights);
  const weatherBuffer = Math.round(Math.max(200, distanceKm * 0.2));
  const total = transport + hotels + food + activities + weatherBuffer;

  return { transport, hotels, food, activities, total };
}

function buildTripPlanningPrompt(params: TripRequest, liveAttractions: string[]): string {
  const cityProfile = getCityProfile(params.toCity);
  const promptAttractions = liveAttractions.length > 0
    ? liveAttractions
    : cityProfile.attractions.map((spot) => spot.name).slice(0, 8);
  const famousSpots = promptAttractions.join(', ');
  return `Create a detailed ${params.days}-day trip plan from ${params.fromCity} to ${params.toCity}.

Preferences:
- Travel mode: ${params.travelMode}
- Trip type: ${params.tripType}
- Budget: ${params.budget}
- Include famous places when suitable: ${famousSpots}

Return strict JSON with keys:
transportOptions, hotelOptions, itinerary, estimatedBudget.

Rules:
- Prices must be in INR
- Include realistic timings and travel durations
- Keep activities practical and city-specific
- Spread places properly across ${params.days} days with no repeated major attractions
- Return JSON only, no markdown.`;
}

type Attraction = {
  name: string;
  type: 'heritage' | 'nature' | 'spiritual' | 'market' | 'beach' | 'museum' | 'food';
  bestTime: 'morning' | 'afternoon' | 'evening';
  avgCost: number;
};

type CityProfile = {
  attractions: Attraction[];
  foodSpots: string[];
  hotelAreas: [string, string];
};

type AttractionCard = {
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
};

function buildCityAwareItinerary(params: TripRequest, cityProfile: CityProfile, liveAttractions: string[]) {
  const dayThemesByTripType: Record<TripRequest['tripType'], string[]> = {
    family: ['Family Highlights', 'Culture & Discovery', 'Relaxed Exploration', 'Parks & Leisure', 'Shopping & Food'],
    solo: ['City Orientation', 'Heritage Deep Dive', 'Local Life', 'Scenic Escape', 'Food & Streets'],
    friends: ['Action Start', 'Adventure & Views', 'Cafe + Hangout', 'Hidden Gems', 'Nightlife & Markets'],
    couple: ['Romantic Arrival', 'Heritage & Cafes', 'Scenic Day', 'Sunset & Fine Dining', 'Leisure & Shopping'],
  };

  const themes = dayThemesByTripType[params.tripType];
  const baseSpots = cityProfile.attractions.length > 0 ? cityProfile.attractions : defaultCityProfile().attractions;
  const liveSpots: Attraction[] = liveAttractions.map((name, index) => ({
    name,
    type: inferAttractionType(name),
    bestTime: index % 3 === 0 ? 'morning' : index % 3 === 1 ? 'afternoon' : 'evening',
    avgCost: 400,
  }));
  const spots = liveSpots.length > 0 ? liveSpots : baseSpots;

  return Array.from({ length: params.days }).map((_, index) => {
    const day = index + 1;
    const morningSpot = spots[(index * 2) % spots.length];
    const afternoonSpot = spots[(index * 2 + 1) % spots.length];
    const dinnerSpot = cityProfile.foodSpots[index % cityProfile.foodSpots.length] || 'Local food street';
    const eveningSpot = spots.find((spot) => spot.bestTime === 'evening') || afternoonSpot;

    return {
      day,
      theme: themes[(day - 1) % themes.length],
      activities: [
        {
          time: '09:00 AM',
          activity: `Visit ${morningSpot.name}`,
          icon: getIconByType(morningSpot.type),
          transport: 'Metro/Auto',
          cost: `₹${morningSpot.avgCost}`,
          location: morningSpot.name,
          description: `${params.toCity} famous ${morningSpot.type} attraction best in morning hours.`,
        },
        {
          time: '01:00 PM',
          activity: `Explore ${afternoonSpot.name}`,
          icon: getIconByType(afternoonSpot.type),
          transport: 'Cab/Auto',
          cost: `₹${afternoonSpot.avgCost}`,
          location: afternoonSpot.name,
          description: `Top-rated ${afternoonSpot.type} spot with enough time for photos and local exploration.`,
        },
        {
          time: '07:00 PM',
          activity: `Dinner at ${dinnerSpot} and evening walk near ${eveningSpot.name}`,
          icon: '🌇',
          transport: 'Local cab',
          cost: '₹600',
          location: dinnerSpot,
          description: 'Famous local food and evening atmosphere to end the day.',
        },
      ],
    };
  });
}

function getCityProfile(city: string): CityProfile {
  const key = city.toLowerCase();
  const profiles: Record<string, CityProfile> = {
    delhi: {
      attractions: [
        { name: 'Red Fort', type: 'heritage', bestTime: 'morning', avgCost: 600 },
        { name: 'Qutub Minar', type: 'heritage', bestTime: 'afternoon', avgCost: 500 },
        { name: 'India Gate', type: 'market', bestTime: 'evening', avgCost: 200 },
        { name: 'Humayun Tomb', type: 'heritage', bestTime: 'morning', avgCost: 550 },
        { name: 'Chandni Chowk', type: 'food', bestTime: 'evening', avgCost: 400 },
      ],
      foodSpots: ['Paranthe Wali Gali', 'Connaught Place', 'Majnu ka Tila'],
      hotelAreas: ['Connaught Place', 'Karol Bagh'],
    },
    jaipur: {
      attractions: [
        { name: 'Amber Fort', type: 'heritage', bestTime: 'morning', avgCost: 700 },
        { name: 'Hawa Mahal', type: 'heritage', bestTime: 'morning', avgCost: 450 },
        { name: 'City Palace', type: 'heritage', bestTime: 'afternoon', avgCost: 650 },
        { name: 'Nahargarh Fort', type: 'nature', bestTime: 'evening', avgCost: 500 },
        { name: 'Johari Bazaar', type: 'market', bestTime: 'evening', avgCost: 350 },
      ],
      foodSpots: ['LMB', 'Masala Chowk', 'MI Road cafes'],
      hotelAreas: ['Bani Park', 'MI Road'],
    },
    goa: {
      attractions: [
        { name: 'Baga Beach', type: 'beach', bestTime: 'evening', avgCost: 300 },
        { name: 'Fort Aguada', type: 'heritage', bestTime: 'afternoon', avgCost: 350 },
        { name: 'Old Goa Churches', type: 'spiritual', bestTime: 'morning', avgCost: 250 },
        { name: 'Anjuna Flea Market', type: 'market', bestTime: 'evening', avgCost: 400 },
        { name: 'Dudhsagar Falls', type: 'nature', bestTime: 'morning', avgCost: 900 },
      ],
      foodSpots: ['Calangute shacks', 'Fontainhas cafes', 'Panaji market food'],
      hotelAreas: ['Calangute', 'Candolim'],
    },
    mumbai: {
      attractions: [
        { name: 'Gateway of India', type: 'heritage', bestTime: 'morning', avgCost: 300 },
        { name: 'Marine Drive', type: 'nature', bestTime: 'evening', avgCost: 200 },
        { name: 'Elephanta Caves', type: 'heritage', bestTime: 'afternoon', avgCost: 700 },
        { name: 'Colaba Causeway', type: 'market', bestTime: 'evening', avgCost: 350 },
        { name: 'Siddhivinayak Temple', type: 'spiritual', bestTime: 'morning', avgCost: 250 },
      ],
      foodSpots: ['Mohammed Ali Road', 'Bandra cafes', 'Juhu food street'],
      hotelAreas: ['Colaba', 'Bandra'],
    },
    bangalore: {
      attractions: [
        { name: 'Bangalore Palace', type: 'heritage', bestTime: 'morning', avgCost: 550 },
        { name: 'Lalbagh Botanical Garden', type: 'nature', bestTime: 'morning', avgCost: 300 },
        { name: 'Cubbon Park', type: 'nature', bestTime: 'evening', avgCost: 200 },
        { name: 'ISKCON Temple', type: 'spiritual', bestTime: 'afternoon', avgCost: 250 },
        { name: 'Commercial Street', type: 'market', bestTime: 'evening', avgCost: 350 },
      ],
      foodSpots: ['VV Puram Food Street', 'Indiranagar', 'MG Road eateries'],
      hotelAreas: ['MG Road', 'Indiranagar'],
    },
    pune: {
      attractions: [
        { name: 'Shaniwar Wada', type: 'heritage', bestTime: 'morning', avgCost: 300 },
        { name: 'Aga Khan Palace', type: 'heritage', bestTime: 'afternoon', avgCost: 300 },
        { name: 'Sinhagad Fort', type: 'nature', bestTime: 'morning', avgCost: 500 },
        { name: 'Dagdusheth Halwai Ganpati Temple', type: 'spiritual', bestTime: 'evening', avgCost: 100 },
        { name: 'Raja Dinkar Kelkar Museum', type: 'museum', bestTime: 'afternoon', avgCost: 200 },
      ],
      foodSpots: ['FC Road', 'JM Road', 'Koregaon Park'],
      hotelAreas: ['Shivaji Nagar', 'Koregaon Park'],
    },
    hyderabad: {
      attractions: [
        { name: 'Charminar', type: 'heritage', bestTime: 'morning', avgCost: 200 },
        { name: 'Golconda Fort', type: 'heritage', bestTime: 'afternoon', avgCost: 600 },
        { name: 'Salar Jung Museum', type: 'museum', bestTime: 'afternoon', avgCost: 350 },
        { name: 'Hussain Sagar Lake', type: 'nature', bestTime: 'evening', avgCost: 200 },
        { name: 'Chowmahalla Palace', type: 'heritage', bestTime: 'morning', avgCost: 300 },
      ],
      foodSpots: ['Shadab', 'Bawarchi', 'Gachibowli food street'],
      hotelAreas: ['Banjara Hills', 'HITEC City'],
    },
    vadodara: {
      attractions: [
        { name: 'Laxmi Vilas Palace', type: 'heritage', bestTime: 'morning', avgCost: 350 },
        { name: 'Sayaji Baug', type: 'nature', bestTime: 'evening', avgCost: 50 },
        { name: 'Baroda Museum & Picture Gallery', type: 'museum', bestTime: 'afternoon', avgCost: 100 },
        { name: 'Kirti Mandir', type: 'heritage', bestTime: 'morning', avgCost: 50 },
        { name: 'EME Temple', type: 'spiritual', bestTime: 'evening', avgCost: 50 },
      ],
      foodSpots: ['Mandvi', 'Alkapuri cafes', 'Fatehgunj street food'],
      hotelAreas: ['Alkapuri', 'Sayajigunj'],
    },
  };

  for (const [name, profile] of Object.entries(profiles)) {
    if (key.includes(name)) {
      return profile;
    }
  }

  return defaultCityProfile();
}

function defaultCityProfile(): CityProfile {
  return {
    attractions: [
      { name: 'City Heritage Landmark', type: 'heritage', bestTime: 'morning', avgCost: 400 },
      { name: 'Central Museum', type: 'museum', bestTime: 'afternoon', avgCost: 350 },
      { name: 'Riverside / Lake Promenade', type: 'nature', bestTime: 'evening', avgCost: 250 },
      { name: 'Old City Market', type: 'market', bestTime: 'evening', avgCost: 300 },
      { name: 'Local Cultural Center', type: 'heritage', bestTime: 'afternoon', avgCost: 350 },
    ],
    foodSpots: ['Old city food street', 'Main market eateries', 'Popular cafe district'],
    hotelAreas: ['City Center', 'Prime Area'],
  };
}

function getIconByType(type: Attraction['type']): string {
  if (type === 'heritage') return '🏛️';
  if (type === 'nature') return '🌿';
  if (type === 'spiritual') return '🛕';
  if (type === 'market') return '🛍️';
  if (type === 'beach') return '🏖️';
  if (type === 'museum') return '🖼️';
  return '🍽️';
}

function buildAttractionsForPlan(city: string, liveAttractions: string[]): AttractionCard[] {
  const cityProfile = getCityProfile(city);
  const curatedNames = cityProfile.attractions.map((spot) => spot.name);
  const isDefaultProfile = curatedNames[0] === 'City Heritage Landmark';
  const filteredLive = liveAttractions
    .filter((name) => isUsefulAttractionName(name))
    .filter((name) => !curatedNames.some((curated) => curated.toLowerCase() === name.toLowerCase()));

  const combined = isDefaultProfile
    ? [...curatedNames, ...filteredLive].slice(0, 8)
    : curatedNames.slice(0, 8);

  const attractionCards = combined.map((name, index) => {
    const curated = cityProfile.attractions.find((spot) => spot.name.toLowerCase() === name.toLowerCase());
    const type = curated?.type || inferAttractionType(name);
    return {
      name,
      category: type === 'spiritual' ? 'Temple' : type === 'nature' ? 'Nature' : type === 'market' ? 'Shopping' : type === 'museum' ? 'Museum' : type === 'beach' ? 'Beach' : 'Monument',
      ticket: index % 2 === 0 ? '₹100' : 'Free',
      ticketNum: index % 2 === 0 ? 100 : 0,
      duration: index % 2 === 0 ? '1-2 hours' : '2-3 hours',
      rating: Math.min(5, 4.3 + (index * 0.1)),
      timing: index % 2 === 0 ? '9:00 AM - 5:00 PM' : '10:00 AM - 8:00 PM',
      closedDay: 'None',
      localTransport: 'Auto ₹50 / Cab ₹150',
      bestTime: curated?.bestTime === 'morning' ? 'Morning' : curated?.bestTime === 'afternoon' ? 'Afternoon' : 'Evening',
      icon: getIconByType(type),
    };
  });

  return attractionCards;
}

function isUsefulAttractionName(name: string): boolean {
  const lower = name.toLowerCase();
  if (lower.length < 4) return false;
  if (/district|constituency|road|ward|taluka|nagar$/.test(lower)) return false;
  return true;
}

function inferAttractionType(name: string): Attraction['type'] {
  const lower = name.toLowerCase();
  if (lower.includes('beach')) return 'beach';
  if (lower.includes('museum') || lower.includes('gallery')) return 'museum';
  if (lower.includes('temple') || lower.includes('mosque') || lower.includes('church') || lower.includes('gurudwara')) return 'spiritual';
  if (lower.includes('market') || lower.includes('bazaar') || lower.includes('mall')) return 'market';
  if (lower.includes('fort') || lower.includes('palace') || lower.includes('gate') || lower.includes('memorial') || lower.includes('tower')) return 'heritage';
  if (lower.includes('park') || lower.includes('lake') || lower.includes('hill') || lower.includes('garden') || lower.includes('sanctuary')) return 'nature';
  return 'heritage';
}

function normalizeMode(mode: string): 'flight' | 'train' | 'bus' | 'cab' {
  if (mode === 'car') return 'cab';
  if (mode === 'flight' || mode === 'train' || mode === 'bus' || mode === 'cab') return mode;
  return 'bus';
}

function estimateTransportPrice(distanceKm: number, mode: 'flight' | 'train' | 'bus' | 'cab'): number {
  const rateByMode: Record<'flight' | 'train' | 'bus' | 'cab', number> = {
    flight: 8.5,
    train: 2.5,
    bus: 2.1,
    cab: 11,
  };
  return Math.max(400, Math.round(distanceKm * rateByMode[mode]));
}

function estimateDuration(mode: 'flight' | 'train' | 'bus' | 'cab', distanceKm: number): string {
  const speedByMode: Record<'flight' | 'train' | 'bus' | 'cab', number> = {
    flight: 500,
    train: 75,
    bus: 55,
    cab: 60,
  };

  let hours = distanceKm / speedByMode[mode];
  if (mode === 'flight') {
    hours += 2;
  }

  const h = Math.max(1, Math.floor(hours));
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
}

function transportProvider(mode: 'flight' | 'train' | 'bus' | 'cab'): string {
  if (mode === 'flight') return 'IndiGo / Air India';
  if (mode === 'train') return 'Indian Railways';
  if (mode === 'bus') return 'State Transport + Private';
  return 'Intercity Cab';
}

function getHotelPriceByBudget(budget: TripRequest['budget']): number {
  if (budget === 'bronze') return 1400;
  if (budget === 'platinum') return 6500;
  return 3200;
}

