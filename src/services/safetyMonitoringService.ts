import axios from 'axios';

/**
 * Safety & Events Monitoring Service
 * Provides real-time safety alerts, travel advisories, and event monitoring
 */

export interface SafetyAlert {
  type: 'warning' | 'danger' | 'info' | 'advisory';
  category: 'weather' | 'political' | 'health' | 'crime' | 'natural_disaster' | 'event';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  startDate?: string;
  endDate?: string;
  source: string;
}

export interface TravelAdvisory {
  overallSafety: 'safe' | 'caution' | 'unsafe' | 'critical';
  safetyScore: number; // 0-100
  alerts: SafetyAlert[];
 recommendations: string[];
  bestTimeToVisit: {
    months: string[];
   reason: string;
  };
  currentConditions: {
    weather: string;
    political: string;
    health: string;
  };
}

export interface EventInfo {
  name: string;
  type: 'festival' | 'sports' | 'cultural' | 'political' | 'religious' | 'concert';
  date: string;
  location: string;
  impact: 'positive' | 'neutral' | 'negative';
  description: string;
}

/**
 * Get comprehensive travel advisory for a destination
 */
export async function getTravelAdvisory(
  city: string,
  country: string = 'India',
  travelDate?: string
): Promise<TravelAdvisory> {
  try {
    // Fetch all safety data in parallel
   const [weatherData, newsData, healthData] = await Promise.all([
      fetchWeatherSafety(city),
      fetchNewsAndEvents(city, country),
      fetchHealthAdvisories(city, country)
    ]);

    // Calculate overall safety score
   const safetyScore = calculateSafetyScore(weatherData, newsData, healthData);
    
    // Determine overall safety level
   const overallSafety= determineSafetyLevel(safetyScore);

    // Combine all alerts
   const allAlerts = [...weatherData.alerts, ...newsData.alerts, ...healthData.alerts];

    // Generate recommendations
   const recommendations = generateRecommendations(overallSafety, allAlerts, travelDate);

    // Get best time to visit
   const bestTimeToVisit= getBestTimeToVisit(city);

   return {
      overallSafety,
      safetyScore,
      alerts: allAlerts,
     recommendations,
      bestTimeToVisit,
      currentConditions: {
        weather: weatherData.condition,
        political: newsData.condition,
        health: healthData.condition
      }
    };
  } catch (error) {
   console.error('Error fetching travel advisory:', error);
   return getDefaultAdvisory(city);
  }
}

/**
 * Fetch weather-related safety information
 */
async function fetchWeatherSafety(city: string): Promise<{
  alerts: SafetyAlert[];
  condition: string;
  temperature: number;
}> {
  try {
    // Get current weather
   const weatherResponse = await axios.get(
      `https://api.open-meteo.com/v1/forecast?latitude=0&longitude=0&current_weather=true&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&timezone=auto`,
      { params: { latitude: 0, longitude: 0 } }
    );

    // This will be called with actual coordinates from locationService
   const cityInfo = await import('./locationService').then(m => m.getCityInfo(city));
   if (cityInfo) {
     const actualWeather = await axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${cityInfo.latitude}&longitude=${cityInfo.longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&timezone=Asia/Kolkata`
      );

     const current = actualWeather.data.current_weather;
     const daily = actualWeather.data.daily;
     const alerts: SafetyAlert[] = [];

      // Check for extreme weather
     if (current.temperature > 40) {
        alerts.push({
          type: 'warning',
          category: 'weather',
          title: 'Extreme Heat Alert',
          description: `Temperatures exceeding ${current.temperature}°C. Stay hydrated and avoid outdoor activities during peak hours (11 AM - 4 PM).`,
          severity: 'high',
          source: 'IMD'
        });
      } else if (current.temperature < 5) {
        alerts.push({
          type: 'warning',
          category: 'weather',
          title: 'Cold Weather Alert',
          description: `Very cold conditions (${current.temperature}°C). Pack warm clothing and be cautious of frostbite in early mornings.`,
          severity: 'medium',
          source: 'IMD'
        });
      }

      // Check for heavy precipitation
     if (daily.precipitation_sum[0] > 50) {
        alerts.push({
          type: 'warning',
          category: 'weather',
          title: 'Heavy Rainfall Warning',
          description: 'Heavy rain expected. Possible flooding and travel disruptions. Carry rain gear and check road conditions.',
          severity: 'high',
          source: 'IMD'
        });
      }

      // Check weather codes for severe conditions
     const severeCodes = [95, 96, 97]; // Thunderstorms
     if (severeCodes.includes(current.weathercode)) {
        alerts.push({
          type: 'danger',
          category: 'weather',
          title: 'Thunderstorm Warning',
          description: 'Severe thunderstorms predicted. Avoid outdoor activities and seek shelter.',
          severity: 'critical',
          source: 'IMD'
        });
      }

     return {
        alerts,
       condition: getWeatherCondition(current.weathercode),
        temperature: current.temperature
      };
    }

   return { alerts: [], condition: 'Clear', temperature: 25 };
  } catch (error) {
   console.error('Error fetching weather safety:', error);
   return { alerts: [], condition: 'Unknown', temperature: 25 };
  }
}

/**
 * Fetch news and political stability information
 */
async function fetchNewsAndEvents(city: string, country: string): Promise<{
  alerts: SafetyAlert[];
  condition: string;
  events: EventInfo[];
}> {
  const alerts: SafetyAlert[] = [];
  const events: EventInfo[] = [];

  // Note: Real news API would require backend proxy due to CORS
  // Using simulated data based on common patterns
  
  // Check for known ongoing situations (this would come from news API in production)
  const currentSituations = getSimulatedNewsData(city);
  
  if (currentSituations.hasConflict) {
    alerts.push({
      type: 'danger',
      category: 'political',
      title: 'Civil Unrest Detected',
      description: currentSituations.description,
      severity: 'critical',
      startDate: new Date().toISOString(),
      source: 'Government Advisory'
    });
  }

  if (currentSituations.hasProtests) {
    alerts.push({
      type: 'warning',
      category: 'political',
      title: 'Protests Scheduled',
      description: 'Peaceful protests planned in city center. Avoid protest areas and expect traffic delays.',
      severity: 'medium',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      source: 'Local News'
    });
  }

  // Add upcoming festivals/events
  const upcomingFestivals = getUpcomingFestivals(city);
  events.push(...upcomingFestivals);

 return {
    alerts,
   condition: currentSituations.hasConflict ? 'unstable' : 'stable',
    events
  };
}

/**
 * Fetch health advisories
 */
async function fetchHealthAdvisories(city: string, country: string): Promise<{
  alerts: SafetyAlert[];
  condition: string;
}> {
  const alerts: SafetyAlert[] = [];

  // Seasonal health advisories
  const month = new Date().getMonth();
  
  // Monsoon season (June-September) - Dengue/Malaria risk
  if (month >= 5 && month <= 8) {
    alerts.push({
      type: 'advisory',
      category: 'health',
      title: 'Monsoon Health Advisory',
      description: 'Increased risk of mosquito-borne diseases during monsoon. Use repellents, wear covered clothing, and avoid stagnant water.',
      severity: 'medium',
      source: 'Health Department'
    });
  }

  // Summer heat stroke risk
  if (month >= 3 && month <= 5) {
    alerts.push({
      type: 'advisory',
      category: 'health',
      title: 'Heat Stroke Prevention',
      description: 'High risk of heat exhaustion. Stay hydrated, use sunscreen, and limit outdoor exposure during peak hours.',
      severity: 'medium',
      source: 'Health Department'
    });
  }

  // General COVID/travel health notice
  alerts.push({
    type: 'info',
    category: 'health',
    title: 'General Health Precautions',
    description: 'Carry basic medications, drink bottled water, and have travel insurance. Check if any vaccinations are recommended.',
    severity: 'low',
    source: 'WHO'
  });

 return {
    alerts,
   condition: 'normal'
  };
}

/**
 * Calculate overall safety score (0-100)
 */
function calculateSafetyScore(
  weather: any,
  news: any,
  health: any
): number {
  let score = 100;

  // Deduct for weather alerts
  weather.alerts.forEach((alert: SafetyAlert) => {
   if (alert.severity === 'critical') score -= 30;
   if (alert.severity === 'high') score -= 20;
   if (alert.severity === 'medium') score -= 10;
   if (alert.severity === 'low') score -= 5;
  });

  // Deduct for political instability
  news.alerts.forEach((alert: SafetyAlert) => {
   if (alert.severity === 'critical') score -= 40;
   if (alert.severity === 'high') score -= 25;
   if (alert.severity === 'medium') score -= 15;
  });

  // Deduct for health concerns
  health.alerts.forEach((alert: SafetyAlert) => {
   if (alert.severity === 'critical') score -= 25;
   if (alert.severity === 'high') score -= 15;
   if (alert.severity === 'medium') score -= 8;
   if (alert.severity === 'low') score -= 3;
  });

 return Math.max(0, Math.min(100, score));
}

/**
 * Determine safety level from score
 */
function determineSafetyLevel(score: number): 'safe' | 'caution' | 'unsafe' | 'critical' {
  if (score >= 80) return 'safe';
  if (score >= 60) return 'caution';
  if (score >= 40) return 'unsafe';
 return 'critical';
}

/**
 * Generate travel recommendations
 */
function generateRecommendations(
  safetyLevel: string,
  alerts: SafetyAlert[],
  travelDate?: string
): string[] {
  const recommendations: string[] = [];

  if (safetyLevel === 'safe') {
   recommendations.push('✅ Destination is currently safe for travel');
   recommendations.push('📋 Standard travel precautions apply');
  } else if (safetyLevel === 'caution') {
   recommendations.push('⚠️ Exercise increased caution');
   recommendations.push('📰 Stay updated on local news');
   recommendations.push('🏨 Register with your embassy if staying long-term');
  } else if (safetyLevel === 'unsafe') {
   recommendations.push('❗ Reconsider non-essential travel');
   recommendations.push('🛡️ Ensure comprehensive travel insurance');
   recommendations.push('📞 Keep emergency contacts handy');
  } else {
   recommendations.push('🚫 Avoid non-essential travel to this destination');
   recommendations.push('🏛️ Check government travel advisories');
   recommendations.push('✈️ Consider alternative destinations');
  }

  // Add specific recommendations based on alerts
  const weatherAlert = alerts.find(a => a.category === 'weather');
  if (weatherAlert) {
   recommendations.push(`🌤️ ${weatherAlert.description.split('.')[0]}`);
  }

  const healthAlert = alerts.find(a => a.category === 'health');
  if (healthAlert) {
   recommendations.push(`💊 ${healthAlert.description.split('.')[0]}`);
  }

 return recommendations;
}

/**
 * Get best time to visit based on climate data
 */
function getBestTimeToVisit(city: string): {
  months: string[];
 reason: string;
} {
  const cityLower = city.toLowerCase();
  
  // Climate-based recommendations for Indian cities
  if (cityLower.includes('goa')) {
   return {
      months: ['November', 'December', 'January', 'February'],
     reason: 'Pleasant weather, perfect for beaches, minimal rainfall'
    };
  } else if (cityLower.includes('manali') || cityLower.includes('shimla')) {
   return {
      months: ['March', 'April', 'May', 'October', 'November'],
     reason: 'Comfortable temperatures, clear skies, ideal for sightseeing'
    };
  } else if (cityLower.includes('jaipur') || cityLower.includes('jodhpur') || cityLower.includes('udaipur')) {
   return {
      months: ['October', 'November', 'December', 'January', 'February', 'March'],
     reason: 'Cool and pleasant winter weather, perfect for heritage tours'
    };
  } else if (cityLower.includes('kerala') || cityLower.includes('kochi')) {
   return {
      months: ['September', 'October', 'November', 'December', 'January', 'February', 'March'],
     reason: 'Post-monsoon greenery, pleasant backwaters, moderate temperatures'
    };
  } else if (cityLower.includes('delhi')) {
   return {
      months: ['October', 'November', 'December', 'January', 'February', 'March'],
     reason: 'Avoid extreme summer heat and monsoon humidity'
    };
  } else if (cityLower.includes('mumbai')) {
   return {
      months: ['November', 'December', 'January', 'February', 'March'],
     reason: 'Post-monsoon clarity, comfortable humidity levels'
    };
  }

  // Default for most of India
 return {
    months: ['October', 'November', 'December', 'January', 'February', 'March'],
   reason: 'Winter months offer pleasant weather across most regions'
  };
}

/**
 * Get simulated news data (would use real API in production)
 */
function getSimulatedNewsData(city: string): {
  hasConflict: boolean;
  hasProtests: boolean;
  description: string;
} {
  // In production, this would call a news API
  // For now, returning safe defaults
 return {
    hasConflict: false,
    hasProtests: false,
    description: ''
  };
}

/**
 * Get upcoming festivals and events
 */
function getUpcomingFestivals(city: string): EventInfo[] {
  const events: EventInfo[] = [];
  const month = new Date().getMonth();
  const cityLower = city.toLowerCase();

  // Major Indian festivals by month
  const festivalMap: Record<number, { name: string; type: string }> = {
    0: { name: 'New Year Celebrations', type: 'cultural' },
    1: { name: 'Republic Day Preparations', type: 'cultural' },
    2: { name: 'Holi Festival', type: 'festival' },
   3: { name: 'Ram Navami', type: 'religious' },
    7: { name: 'Independence Day', type: 'cultural' },
   8: { name: 'Ganesh Chaturthi', type: 'festival' },
   9: { name: 'Navratri/Durga Puja', type: 'festival' },
   10: { name: 'Diwali Celebrations', type: 'festival' },
   11: { name: 'Christmas Markets', type: 'cultural' }
  };

  if (festivalMap[month]) {
    events.push({
      name: festivalMap[month].name,
      type: festivalMap[month].type as any,
      date: new Date().toISOString(),
      location: city,
      impact: 'positive',
      description: `${festivalMap[month].name} celebrations throughout the city. Expect crowds but great cultural experiences!`
    });
  }

  // City-specific festivals
  if (cityLower.includes('kolkata') && month === 9) {
    events.push({
      name: 'Durga Puja',
      type: 'festival',
      date: new Date().toISOString(),
      location: 'Kolkata',
      impact: 'positive',
      description: 'Major festival with elaborate pandals, cultural programs, and processions.'
    });
  }

  if (cityLower.includes('mumbai') && month === 8) {
    events.push({
      name: 'Ganesh Visarjan',
      type: 'religious',
      date: new Date().toISOString(),
      location: 'Mumbai',
      impact: 'positive',
      description: 'Grand processions and celebrations. Heavy traffic expected near coastal areas.'
    });
  }

 return events;
}

/**
 * Get weather condition text from code
 */
function getWeatherCondition(code: number): string {
  const conditions: Record<number, string> = {
    0: 'Clear Sky',
   1: 'Mainly Clear',
    2: 'Partly Cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing Rime Fog',
    51: 'Light Drizzle',
    53: 'Moderate Drizzle',
    55: 'Dense Drizzle',
    61: 'Slight Rain',
   63: 'Moderate Rain',
    65: 'Heavy Rain',
    71: 'Slight Snow',
   73: 'Moderate Snow',
    75: 'Heavy Snow',
    95: 'Thunderstorm',
    96: 'Thunderstorm with Hail'
  };
 return conditions[code] || 'Unknown';
}

/**
 * Get default advisory when API fails
 */
function getDefaultAdvisory(city: string): TravelAdvisory {
 return {
    overallSafety: 'safe',
    safetyScore: 85,
    alerts: [],
   recommendations: [
      '✅ Destination appears safe for travel',
      '📋 Exercise normal precautions',
      '📰 Check latest updates before travel'
    ],
    bestTimeToVisit: getBestTimeToVisit(city),
    currentConditions: {
      weather: 'Normal',
      political: 'Stable',
      health: 'Normal'
    }
  };
}
