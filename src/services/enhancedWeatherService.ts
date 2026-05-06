/**
 * Enhanced Weather Service with OpenWeather Integration
 * Provides detailed forecasts, alerts, and historical data
 */

import axios from 'axios';

const OPENWEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';

export interface WeatherForecast {
  current: {
    temp: number;
    feelsLike: number;
    humidity: number;
    pressure: number;
    windSpeed: number;
   condition: string;
    description: string;
    icon: string;
  };
  forecast: DailyForecast[];
  alerts: WeatherAlert[];
  airQuality?: AirQualityData;
}

export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
 condition: string;
  precipitation: number;
  humidity: number;
  windSpeed: number;
  sunrise: string;
  sunset: string;
}

export interface WeatherAlert {
  type: 'heat' | 'cold' | 'rain' | 'storm' | 'flood' | 'wind';
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  title: string;
  description: string;
  effective: string;
 expires: string;
}

interface AirQualityData {
  aqi: number; // 1-5 scale
  pm25: number;
  pm10: number;
  quality: 'good' | 'fair' | 'moderate' | 'poor' | 'very_poor';
}

/**
 * Get comprehensive weather data using OpenWeather API
 */
export async function getDetailedWeather(
  city: string,
 country: string = 'IN'
): Promise<WeatherForecast | null> {
  try {
   if (!OPENWEATHER_API_KEY) {
     console.warn('OpenWeather API key not configured');
     return getFallbackWeather(city);
    }

    // Get coordinates for the city
   const geoResponse = await axios.get(
      `${OPENWEATHER_BASE_URL}/geo/1.0?q=${city},${country}&limit=1&appid=${OPENWEATHER_API_KEY}`
    );

   if (!geoResponse.data || geoResponse.data.length === 0) {
     return getFallbackWeather(city);
    }

   const { lat, lon, name } = geoResponse.data[0];

    // Fetch current weather and forecast in parallel
   const [currentWeather, forecastData, airPollution] = await Promise.all([
      getCurrentWeather(lat, lon),
      getForecast(lat, lon),
      getAirQuality(lat, lon)
    ]);

    // Check for weather alerts
   const alerts = getWeatherAlerts(currentWeather, forecastData);

   return {
      current: currentWeather,
      forecast: forecastData,
     alerts,
      airQuality: airPollution
    };
  } catch (error) {
   console.error('Error fetching weather data:', error);
   return getFallbackWeather(city);
  }
}

/**
 * Get current weather conditions
 */
async function getCurrentWeather(
  lat: number,
  lon: number
): Promise<WeatherForecast['current']> {
 const response = await axios.get(
    `${OPENWEATHER_BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`
  );

 const data = response.data;
  
 return {
    temp: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    pressure: data.main.pressure,
    windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
   condition: data.weather[0].main,
    description: data.weather[0].description,
    icon: data.weather[0].icon
  };
}

/**
 * Get 5-day forecast
 */
async function getForecast(
  lat: number,
  lon: number
): Promise<DailyForecast[]> {
 const response = await axios.get(
    `${OPENWEATHER_BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`
  );

 const list = response.data.list;
  
  // Group by day and create daily summaries
 const dailyData: Record<string, any[]> = {};
  
  list.forEach((item: any) => {
   const date = item.dt_txt.split(' ')[0];
   if (!dailyData[date]) {
      dailyData[date] = [];
    }
    dailyData[date].push(item);
  });

  // Create daily forecasts
 const forecasts: DailyForecast[] = [];
  
  Object.entries(dailyData).forEach(([date, items]) => {
   const temps = items.map((i: any) => i.main.temp);
   const mainItem = items.find((i: any) => i.dt_txt.includes('12:00:00')) || items[0];
    
    forecasts.push({
      date,
      tempMax: Math.round(Math.max(...temps)),
      tempMin: Math.round(Math.min(...temps)),
     condition: mainItem.weather[0].main,
      precipitation: Math.round(mainItem.pop * 100), // Probability of precipitation
      humidity: mainItem.main.humidity,
      windSpeed: Math.round(mainItem.wind.speed * 3.6),
      sunrise: new Date(items[0].dt * 1000).toLocaleTimeString(),
      sunset: new Date(items[items.length - 1].dt * 1000).toLocaleTimeString()
    });
  });

 return forecasts.slice(0, 5); // Return next 5 days
}

/**
 * Get air quality data
 */
async function getAirQuality(
  lat: number,
  lon: number
): Promise<AirQualityData | undefined> {
  try {
   const response = await axios.get(
      `${OPENWEATHER_BASE_URL}/air_pollution?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}`
    );

   const data = response.data.list[0];
   const aqi = data.components;
    
    // Calculate AQI (simplified)
   const pm25 = aqi.pm2_5;
   const pm10 = aqi.pm10;
    
    let quality: AirQualityData['quality'] = 'good';
    let aqiValue = 1;

   if (pm25 > 75 || pm10 > 150) {
      quality= 'very_poor';
     aqiValue = 5;
    } else if (pm25 > 55 || pm10 > 100) {
      quality = 'poor';
      aqiValue = 4;
    } else if (pm25 > 35 || pm10 > 60) {
      quality = 'moderate';
      aqiValue = 3;
    } else if (pm25 > 15 || pm10 > 30) {
      quality = 'fair';
      aqiValue = 2;
    }

   return {
      aqi: aqiValue,
      pm25: Math.round(pm25),
      pm10: Math.round(pm10),
      quality
    };
  } catch (error) {
   console.warn('Could not fetch air quality data');
   return undefined;
  }
}

/**
 * Generate weather alerts based on conditions
 */
function getWeatherAlerts(
  current: WeatherForecast['current'],
  forecast: DailyForecast[]
): WeatherAlert[] {
 const alerts: WeatherAlert[] = [];

  // Heat alert
  if (current.temp > 40) {
   alerts.push({
     type: 'heat',
      severity: current.temp > 45 ? 'extreme' : 'severe',
      title: 'Extreme Heat Warning',
      description: `Temperature at ${current.temp}°C. Avoid outdoor activities during peak hours (11 AM - 4 PM). Stay hydrated and seek shade.`,
      effective: new Date().toISOString(),
      expires: new Date(Date.now() +24 * 60 * 60 * 1000).toISOString()
    });
  } else if (current.temp > 35) {
   alerts.push({
     type: 'heat',
      severity: 'moderate',
      title: 'High Temperature Advisory',
      description: `Warm conditions (${current.temp}°C). Use sun protection and drink plenty of water.`,
      effective: new Date().toISOString(),
      expires: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString()
    });
  }

  // Cold alert
  if (current.temp < 5) {
   alerts.push({
     type: 'cold',
      severity: current.temp < 0 ? 'severe' : 'moderate',
      title: 'Cold Weather Alert',
      description: `Very cold conditions (${current.temp}°C). Dress warmly in layers and protect exposed skin.`,
      effective: new Date().toISOString(),
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    });
  }

  // Storm alert
 const stormConditions = ['Thunderstorm', 'Rain', 'Drizzle'];
  if (stormConditions.includes(current.condition)) {
   const hasStorm = forecast.some(day => 
      day.condition === 'Thunderstorm' || day.precipitation> 80
    );
    
   if (hasStorm) {
     alerts.push({
       type: 'storm',
        severity: 'moderate',
        title: 'Storm/Rain Expected',
        description: 'Heavy rain or thunderstorms forecasted. Carry umbrella/raincoat and avoid waterlogged areas.',
        effective: new Date().toISOString(),
        expires: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
      });
    }
  }

  // Wind alert
  if (current.windSpeed > 60) {
   alerts.push({
     type: 'wind',
      severity: current.windSpeed > 100 ? 'severe' : 'moderate',
      title: 'High Wind Warning',
      description: `Strong winds (${current.windSpeed} km/h). Secure loose objects and be cautious while driving.`,
      effective: new Date().toISOString(),
      expires: new Date(Date.now() +12 * 60 * 60 * 1000).toISOString()
    });
  }

 return alerts;
}

/**
 * Fallback weather service when API is unavailable
 */
function getFallbackWeather(city: string): WeatherForecast | null {
  // Simulated weather data based on city and season
 const month = new Date().getMonth();
  
  // Default values for Indian cities
  let baseTemp = 28;
  let condition= 'Clear';
  
  // Adjust for summer (April-June)
  if (month >= 3 && month <= 5) {
    baseTemp = 38;
  }
  
  // Adjust for monsoon (June-September)
  if (month >= 5 && month <= 8) {
   condition = 'Rain';
    baseTemp = 30;
  }
  
  // Adjust for winter (November-February)
  if (month >= 10 || month <= 1) {
    baseTemp = 22;
  }

 return {
    current: {
      temp: baseTemp,
      feelsLike: baseTemp + 2,
      humidity: 60,
      pressure: 1013,
      windSpeed: 10,
     condition,
      description: condition.toLowerCase(),
      icon: condition === 'Clear' ? '01d' : '10d'
    },
    forecast: [],
   alerts: [],
    airQuality: undefined
  };
}

/**
 * Get travel suitability score based on weather
 */
export function getTravelSuitabilityScore(weather: WeatherForecast): number {
  let score = 100;

 const { current, alerts } = weather;

  // Temperature penalties
  if (current.temp > 40) score -= 40;
  else if (current.temp > 35) score -= 25;
  else if (current.temp > 30) score -= 10;
  else if (current.temp < 5) score -= 30;
  else if (current.temp < 10) score -= 15;

  // Condition penalties
  if (current.condition === 'Thunderstorm') score -= 30;
  if (current.condition === 'Rain') score -= 15;
  if (current.condition === 'Fog') score -= 20;

  // Alert penalties
  alerts.forEach(alert => {
   if (alert.severity === 'extreme') score -= 40;
   if (alert.severity === 'severe') score -= 25;
   if (alert.severity === 'moderate') score -= 15;
   if (alert.severity === 'minor') score -= 5;
  });

  // Air quality penalty
  if (weather.airQuality) {
   if (weather.airQuality.quality === 'very_poor') score -= 30;
   if (weather.airQuality.quality === 'poor') score -= 20;
   if (weather.airQuality.quality === 'moderate') score -= 10;
  }

 return Math.max(0, Math.min(100, score));
}

/**
 * Get packing recommendations based on weather
 */
export function getPackingRecommendations(weather: WeatherForecast): string[] {
 const recommendations: string[] = [];
 const { current, forecast } = weather;

  // Temperature-based
  if (current.temp > 35) {
   recommendations.push('☀️ Lightweight, light-colored cotton clothing');
   recommendations.push('🧴 High SPF sunscreen (50+)');
   recommendations.push('👒 Wide-brimmed hat and sunglasses');
   recommendations.push('💧 Reusable water bottle');
  } else if (current.temp < 10) {
   recommendations.push('🧥 Heavy woolen jacket/coat');
   recommendations.push('🧣 Woolen accessories (scarf, gloves, cap)');
   recommendations.push('🧦 Thermal innerwear');
   recommendations.push('👢 Waterproof boots');
  } else if (current.temp < 20) {
   recommendations.push('🧥 Light sweater or jacket for evenings');
   recommendations.push('👕 Layered clothing');
  }

  // Rain preparation
  if (current.condition === 'Rain' || forecast.some(d => d.precipitation> 50)) {
   recommendations.push('☂️ Compact umbrella or raincoat');
   recommendations.push('👟 Waterproof footwear');
   recommendations.push('💼 Waterproof bag cover');
  }

  // Air quality
  if (weather.airQuality?.quality === 'poor' || weather.airQuality?.quality === 'very_poor') {
   recommendations.push('😷 N95/Pollution mask');
   recommendations.push('💊 Basic respiratory medications');
  }

  // General essentials
 recommendations.push('📱 Power bank for phone');
 recommendations.push('💊 Basic first-aid kit');
 recommendations.push('📋 Emergency contact list');

 return recommendations;
}
