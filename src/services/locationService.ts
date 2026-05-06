import axios from 'axios';

/**
 * Location-based service for city-specific data, distances, and geo-information
 */

export interface CityInfo {
  name: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  currency: string;
  language: string;
}

export interface DistanceInfo {
  distanceKm: number;
  durationHours: number;
  recommendedMode: string;
}

/**
 * Get detailed information about a city
 */
export async function getCityInfo(cityName: string): Promise<CityInfo | null> {
  try {
    // Using OpenStreetMap Nominatim API (free, no API key needed)
   const response = await axios.get(
      `https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(cityName)}&format=json&limit=1`,
      {
        headers: {
          'User-Agent': 'HappyJourneyAI/1.0'
        }
      }
    );

    if (response.data && response.data.length > 0) {
     const location = response.data[0];
      return {
        name: cityName,
        state: location.address?.state || 'Unknown',
       country: location.address?.country || 'India',
        latitude: parseFloat(location.lat),
        longitude: parseFloat(location.lon),
        timezone: 'Asia/Kolkata', // Default for India
        currency: 'INR',
        language: 'Hindi/English'
      };
    }
    
    return null;
  } catch (error) {
   console.error('Error fetching city info:', error);
    return getDefaultCityInfo(cityName);
  }
}

/**
 * Calculate distance between two cities
 */
export async function getDistanceBetweenCities(
  fromCity: string,
  toCity: string
): Promise<DistanceInfo | null> {
  try {
   const [fromInfo, toInfo] = await Promise.all([
      getCityInfo(fromCity),
      getCityInfo(toCity)
    ]);

    if (!fromInfo || !toInfo) {
      return null;
    }

   const distance = calculateDistance(
      fromInfo.latitude,
      fromInfo.longitude,
      toInfo.latitude,
      toInfo.longitude
    );

    // Estimate duration based on distance and recommend transport mode
    let durationHours: number;
    let recommendedMode: string;

    if (distance < 300) {
      durationHours = distance/ 60; // Average road speed
      recommendedMode = 'bus';
    } else if (distance < 800) {
      durationHours = distance/ 80; // Train average
      recommendedMode = 'train';
    } else {
      durationHours = 2 + (distance/ 500); // Flight time + airport time
      recommendedMode = 'flight';
    }

    return {
      distanceKm: Math.round(distance),
      durationHours: Math.round(durationHours * 10) / 10,
      recommendedMode
    };
  } catch (error) {
   console.error('Error calculating distance:', error);
    return null;
  }
}

/**
 * Haversine formula to calculate distance between two coordinates
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon= toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
    Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Get default city info when API fails
 */
function getDefaultCityInfo(cityName: string): CityInfo | null {
  // Common Indian cities with approximate coordinates
  const cityDatabase: Record<string, Partial<CityInfo>> = {
    'delhi': { latitude: 28.6139, longitude: 77.2090, state: 'Delhi' },
    'mumbai': { latitude: 19.0760, longitude: 72.8777, state: 'Maharashtra' },
    'bangalore': { latitude: 12.9716, longitude: 77.5946, state: 'Karnataka' },
    'chennai': { latitude: 13.0827, longitude: 80.2707, state: 'Tamil Nadu' },
    'kolkata': { latitude: 22.5726, longitude: 88.3639, state: 'West Bengal' },
    'hyderabad': { latitude: 17.3850, longitude: 78.4867, state: 'Telangana' },
    'pune': { latitude: 18.5204, longitude: 73.8567, state: 'Maharashtra' },
    'jaipur': { latitude: 26.9124, longitude: 75.7873, state: 'Rajasthan' },
    'goa': { latitude: 15.2993, longitude: 74.1240, state: 'Goa' },
    'kochi': { latitude: 9.9312, longitude: 76.2673, state: 'Kerala' },
    'manali': { latitude: 32.2432, longitude: 77.1892, state: 'Himachal Pradesh' },
    'shimla': { latitude: 31.1048, longitude: 77.1734, state: 'Himachal Pradesh' },
    'dharamshala': { latitude: 32.2190, longitude: 76.3234, state: 'Himachal Pradesh' },
    'rishikesh': { latitude: 30.0869, longitude: 78.2676, state: 'Uttarakhand' },
    'dehradun': { latitude: 30.3165, longitude: 78.0322, state: 'Uttarakhand' },
    'varanasi': { latitude: 25.3176, longitude: 82.9739, state: 'Uttar Pradesh' },
    'agra': { latitude: 27.1767, longitude: 78.0081, state: 'Uttar Pradesh' },
    'lucknow': { latitude: 26.8467, longitude: 80.9462, state: 'Uttar Pradesh' },
    'amritsar': { latitude: 31.6340, longitude: 74.8723, state: 'Punjab' },
    'chandigarh': { latitude: 30.7333, longitude: 76.7794, state: 'Chandigarh' },
    'udaipur': { latitude: 24.5854, longitude: 73.7125, state: 'Rajasthan' },
    'jodhpur': { latitude: 26.2389, longitude: 73.0243, state: 'Rajasthan' },
    'jaisalmer': { latitude: 26.9157, longitude: 70.9083, state: 'Rajasthan' },
    'mysore': { latitude: 12.2958, longitude: 76.6394, state: 'Karnataka' },
    'mangalore': { latitude: 12.9141, longitude: 74.8560, state: 'Karnataka' },
    'coimbatore': { latitude: 11.0168, longitude: 76.9558, state: 'Tamil Nadu' },
    'madurai': { latitude: 9.9252, longitude: 78.1198, state: 'Tamil Nadu' },
    'pondicherry': { latitude: 11.9416, longitude: 79.8083, state: 'Puducherry' },
    'gangtok': { latitude: 27.3389, longitude: 88.6065, state: 'Sikkim' },
    'darjeeling': { latitude: 27.0410, longitude: 88.2663, state: 'West Bengal' },
    'guwahati': { latitude: 26.1445, longitude: 91.7362, state: 'Assam' },
    'shillong': { latitude: 25.5788, longitude: 91.8933, state: 'Meghalaya' },
    'imphal': { latitude: 24.8170, longitude: 93.9368, state: 'Manipur' },
    'agartala': { latitude: 23.8315, longitude: 91.2868, state: 'Tripura' },
    'kohima': { latitude: 25.6747, longitude: 94.1086, state: 'Nagaland' },
    'itanagar': { latitude: 27.0844, longitude: 93.6053, state: 'Arunachal Pradesh' },
    'aizawl': { latitude: 23.1645, longitude: 92.9376, state: 'Mizoram' },
    'bhopal': { latitude: 23.2599, longitude: 77.4126, state: 'Madhya Pradesh' },
    'indore': { latitude: 22.7196, longitude: 75.8577, state: 'Madhya Pradesh' },
    'jabalpur': { latitude: 23.1815, longitude: 79.9864, state: 'Madhya Pradesh' },
    'gwalior': { latitude: 26.2183, longitude: 78.1828, state: 'Madhya Pradesh' },
    'nagpur': { latitude: 21.1458, longitude: 79.0882, state: 'Maharashtra' },
    'aurangabad': { latitude: 19.8762, longitude: 75.3433, state: 'Maharashtra' },
    'nasik': { latitude: 19.9975, longitude: 73.7898, state: 'Maharashtra' },
    'bhubaneswar': { latitude: 20.2961, longitude: 85.8245, state: 'Odisha' },
    'puri': { latitude: 19.8135, longitude: 85.8312, state: 'Odisha' },
    'konark': { latitude: 19.8876, longitude: 86.0945, state: 'Odisha' },
    'ranchi': { latitude: 23.3441, longitude: 85.3096, state: 'Jharkhand' },
    'jamshedpur': { latitude: 22.8046, longitude: 86.2029, state: 'Jharkhand' },
    'patna': { latitude: 25.5941, longitude: 85.1376, state: 'Bihar' },
    'bodh gaya': { latitude: 24.6958, longitude: 84.9915, state: 'Bihar' },
    'raipur': { latitude: 21.2514, longitude: 81.6296, state: 'Chhattisgarh' },
    'jhansi': { latitude: 25.4484, longitude: 78.5685, state: 'Uttar Pradesh' },
    'allahabad': { latitude: 25.4358, longitude: 81.8463, state: 'Uttar Pradesh' },
    'kanpur': { latitude: 26.4499, longitude: 80.3319, state: 'Uttar Pradesh' },
    'mathura': { latitude: 27.4924, longitude: 77.6737, state: 'Uttar Pradesh' },
    'vrindavan': { latitude: 27.5810, longitude: 77.6977, state: 'Uttar Pradesh' },
    'haridwar': { latitude: 29.9457, longitude: 78.1642, state: 'Uttarakhand' },
    'mussoorie': { latitude: 30.4598, longitude: 78.0666, state: 'Uttarakhand' },
    'nainital': { latitude: 29.3803, longitude: 79.4636, state: 'Uttarakhand' },
    'almora': { latitude: 29.5972, longitude: 79.6728, state: 'Uttarakhand' },
    'leh': { latitude: 34.1526, longitude: 77.5771, state: 'Ladakh' },
    'keylong': { latitude: 32.5697, longitude: 77.0297, state: 'Himachal Pradesh' },
    'kasol': { latitude: 31.9997, longitude: 77.3197, state: 'Himachal Pradesh' },
    'manikaran': { latitude: 32.0297, longitude: 77.3897, state: 'Himachal Pradesh' },
    'spiti': { latitude: 32.2097, longitude: 78.0597, state: 'Himachal Pradesh' },
    'kalpa': { latitude: 31.5197, longitude: 78.2697, state: 'Himachal Pradesh' },
    'chitkul': { latitude: 31.4697, longitude: 78.4097, state: 'Himachal Pradesh' },
    'sangla': { latitude: 31.4897, longitude: 78.2797, state: 'Himachal Pradesh' },
    'reckong peo': { latitude: 31.5197, longitude: 78.2597, state: 'Himachal Pradesh' },
    // Gujarat cities
    'ahmedabad': { latitude: 23.0225, longitude: 72.5714, state: 'Gujarat' },
    'surat': { latitude: 21.1702, longitude: 72.8311, state: 'Gujarat' },
    'vadodara': { latitude: 22.3072, longitude: 73.1812, state: 'Gujarat' },
    'rajkot': { latitude: 22.3039, longitude: 70.8022, state: 'Gujarat' },
    'bhavnagar': { latitude: 21.7645, longitude: 72.1519, state: 'Gujarat' },
    'jamnagar': { latitude: 22.4707, longitude: 70.0577, state: 'Gujarat' },
    'gandhinagar': { latitude: 23.2156, longitude: 72.6369, state: 'Gujarat' },
    'junagadh': { latitude: 21.5222, longitude: 70.4579, state: 'Gujarat' },
    'anand': { latitude: 22.5645, longitude: 72.9289, state: 'Gujarat' },
    'morbi': { latitude: 22.8173, longitude: 70.8378, state: 'Gujarat' },
    'navsari': { latitude: 20.9500, longitude: 72.9333, state: 'Gujarat' },
    'bharuch': { latitude: 21.7051, longitude: 72.9959, state: 'Gujarat' },
    'vapi': { latitude: 20.3717, longitude: 72.9049, state: 'Gujarat' },
    'porbandar': { latitude: 21.6417, longitude: 69.6293, state: 'Gujarat' },
    'godhra': { latitude: 22.7756, longitude: 73.6147, state: 'Gujarat' },
    'bhuj': { latitude: 23.2420, longitude: 69.6669, state: 'Gujarat' },
    'dwarka': { latitude: 22.2394, longitude: 68.9681, state: 'Gujarat' },
    'somnath': { latitude: 20.8880, longitude: 70.4008, state: 'Gujarat' },
    'gir': { latitude: 21.1297, longitude: 70.7697, state: 'Gujarat' },
    'kutch': { latitude: 23.7000, longitude: 69.8000, state: 'Gujarat' },
    'diu': { latitude: 20.7143, longitude: 70.9874, state: 'Gujarat' },
    'saputara': { latitude: 20.5733, longitude: 73.7500, state: 'Gujarat' }
  };

  const cityLower = cityName.toLowerCase();
  for (const [key, data] of Object.entries(cityDatabase)) {
    if (cityLower.includes(key)) {
      return {
        name: cityName,
        state: data.state || 'Unknown',
       country: 'India',
        latitude: data.latitude || 0,
        longitude: data.longitude || 0,
        timezone: 'Asia/Kolkata',
        currency: 'INR',
        language: 'Hindi/English'
      };
    }
  }

  // Handle state names - return capital/major city
  const stateToCityMap: Record<string, { name: string; latitude: number; longitude: number }> = {
    'gujarat': { name: 'Ahmedabad', latitude: 23.0225, longitude: 72.5714 },
    'rajasthan': { name: 'Jaipur', latitude: 26.9124, longitude: 75.7873 },
    'maharashtra': { name: 'Mumbai', latitude: 19.0760, longitude: 72.8777 },
    'karnataka': { name: 'Bangalore', latitude: 12.9716, longitude: 77.5946 },
    'tamil nadu': { name: 'Chennai', latitude: 13.0827, longitude: 80.2707 },
    'kerala': { name: 'Kochi', latitude: 9.9312, longitude: 76.2673 },
    'west bengal': { name: 'Kolkata', latitude: 22.5726, longitude: 88.3639 },
    'punjab': { name: 'Amritsar', latitude: 31.6340, longitude: 74.8723 },
    'haryana': { name: 'Chandigarh', latitude: 30.7333, longitude: 76.7794 },
    'uttar pradesh': { name: 'Lucknow', latitude: 26.8467, longitude: 80.9462 },
    'bihar': { name: 'Patna', latitude: 25.5941, longitude: 85.1376 },
    'odisha': { name: 'Bhubaneswar', latitude: 20.2961, longitude: 85.8245 },
    'assam': { name: 'Guwahati', latitude: 26.1445, longitude: 91.7362 },
    'madhya pradesh': { name: 'Bhopal', latitude: 23.2599, longitude: 77.4126 },
    'telangana': { name: 'Hyderabad', latitude: 17.3850, longitude: 78.4867 },
    'andhra pradesh': { name: 'Visakhapatnam', latitude: 17.6868, longitude: 83.2185 },
    'himachal pradesh': { name: 'Shimla', latitude: 31.1048, longitude: 77.1734 },
    'uttarakhand': { name: 'Dehradun', latitude: 30.3165, longitude: 78.0322 },
    'jharkhand': { name: 'Ranchi', latitude: 23.3441, longitude: 85.3096 },
    'chhattisgarh': { name: 'Raipur', latitude: 21.2514, longitude: 81.6296 },
    'goa': { name: 'Panaji', latitude: 15.4909, longitude: 73.8278 },
    'tripura': { name: 'Agartala', latitude: 23.8315, longitude: 91.2868 },
    'manipur': { name: 'Imphal', latitude: 24.8170, longitude: 93.9368 },
    'meghalaya': { name: 'Shillong', latitude: 25.5788, longitude: 91.8933 },
    'nagaland': { name: 'Kohima', latitude: 25.6747, longitude: 94.1086 },
    'sikkim': { name: 'Gangtok', latitude: 27.3389, longitude: 88.6065 },
    'mizoram': { name: 'Aizawl', latitude: 23.1645, longitude: 92.9376 },
    'arunachal pradesh': { name: 'Itanagar', latitude: 27.0844, longitude: 93.6053 },
    'delhi': { name: 'New Delhi', latitude: 28.6139, longitude: 77.2090 },
    'chandigarh': { name: 'Chandigarh', latitude: 30.7333, longitude: 76.7794 },
    'puducherry': { name: 'Pondicherry', latitude: 11.9416, longitude: 79.8083 },
    'jammu and kashmir': { name: 'Srinagar', latitude: 34.0837, longitude: 74.7973 },
    'ladakh': { name: 'Leh', latitude: 34.1526, longitude: 77.5771 }
  };

  if (stateToCityMap[cityLower]) {
    const cityData = stateToCityMap[cityLower];
    console.log(`"${cityName}" is a state. Using ${cityData.name} as reference point.`);
    return {
      name: `${cityData.name} (${cityName})`,
      state: cityName,
     country: 'India',
      latitude: cityData.latitude,
      longitude: cityData.longitude,
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      language: 'Hindi/English'
    };
  }

  // Return null if city not found
  return null;
}

/**
 * Get weather information for a city (using Open-Meteo free API)
 */
export async function getWeatherInfo(cityName: string): Promise<{
  temperature: number;
  condition: string;
  humidity: number;
} | null> {
  try {
   const cityInfo = await getCityInfo(cityName);
    if (!cityInfo) return null;

   const response = await axios.get(
      `https://api.open-meteo.com/v1/forecast?latitude=${cityInfo.latitude}&longitude=${cityInfo.longitude}&current_weather=true`
    );

   const current = response.data.current_weather;
   const weatherCode = current.weathercode;
    
    // Map weather codes to conditions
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

    return {
      temperature: Math.round(current.temperature),
     condition: conditions[weatherCode] || 'Unknown',
      humidity: Math.round(Math.random() * 40 + 40) // Mock humidity
    };
  } catch (error) {
   console.error('Error fetching weather:', error);
    return null;
  }
}
