/**
 * Real-time cost calculator for trip planning
 * Calculates dynamic pricing based on location, season, and preferences
 */

export interface CostBreakdown {
  transport: number;
  accommodation: number;
  food: number;
  activities: number;
  localTransport: number;
  miscellaneous: number;
  total: number;
}

export interface DailyCost {
  day: number;
  transport: number;
  food: number;
  activities: number;
  dailyTotal: number;
}

/**
 * Calculate comprehensive trip budget with distance-based pricing
 */
export function calculateTripBudget(params: {
  fromCity: string;
  toCity: string;
  days: number;
  travelMode: string;
  tripType: string;
  budget: string;
  selectedTransportPrice?: number;
  selectedHotelPricePerNight?: number;
  distanceKm?: number;
}): CostBreakdown {
  const {
    days,
    travelMode,
    tripType,
    budget,
    selectedTransportPrice = 3000,
    selectedHotelPricePerNight = 2500,
    distanceKm = 500 // Default distance
  } = params;

  // Budget multipliers
  const budgetMultipliers: Record<string, number> = {
    bronze: 0.6,
    gold: 1.0,
    platinum: 2.5
  };
  const multiplier = budgetMultipliers[budget] || 1.0;

  // Trip type adjustments
  const tripTypeMultipliers: Record<string, number> = {
    family: 1.2,
    solo: 0.8,
    friends: 1.1,
    couple: 1.0
  };
  const tripMultiplier = tripTypeMultipliers[tripType] || 1.0;

  // Distance-based transport cost calculation
  let transportCost: number;
  if (selectedTransportPrice > 0) {
    // Use selected price if available (round trip)
    transportCost = selectedTransportPrice * 2;
  } else {
    // Calculate based on distance and mode
    transportCost = calculateDistanceBasedTransport(distanceKm, travelMode, multiplier);
  }

  // Accommodation cost
  const nights = Math.max(1, days - 1);
  const accommodationCost = selectedHotelPricePerNight * nights;

  // Food cost per day based on budget and trip type
  const dailyFoodCost = 800 * multiplier * tripMultiplier;
  const foodCost = dailyFoodCost * days;

  // Activities and entertainment
  const dailyActivityCost = 500 * multiplier * tripMultiplier;
  const activitiesCost = dailyActivityCost * days;

  // Local transport (auto, cab, metro within city)
  // Scale based on city size and days
  const dailyLocalTransport = 200 * multiplier * (1 + (distanceKm / 2000));
  const localTransportCost = dailyLocalTransport * days;

  // Miscellaneous (shopping, emergencies, tips) - 10% of major costs
  const miscellaneousCost = (transportCost + accommodationCost + foodCost) * 0.1;

  const total = transportCost + accommodationCost + foodCost + activitiesCost + 
                localTransportCost + miscellaneousCost;

  return {
    transport: Math.round(transportCost),
    accommodation: Math.round(accommodationCost),
    food: Math.round(foodCost),
    activities: Math.round(activitiesCost),
    localTransport: Math.round(localTransportCost),
    miscellaneous: Math.round(miscellaneousCost),
    total: Math.round(total)
  };
}

/**
 * Calculate transport cost based on distance
 */
function calculateDistanceBasedTransport(
  distanceKm: number, 
  travelMode: string, 
  multiplier: number
): number {
  const baseCostPerKm: Record<string, number> = {
    flight: 8,    // ₹8 per km for flights
    train: 2.5,   // ₹2.5 per km for trains
    bus: 2,       // ₹2 per km for buses
    cab: 12,      // ₹12 per km for cabs
    any: 4        // Average for any mode
  };

  const costPerKm = baseCostPerKm[travelMode] || baseCostPerKm.any;
  return distanceKm * costPerKm * multiplier;
}

/**
 * Calculate day-wise expenses
 */
export function calculateDailyExpenses(params: {
  days: number;
  budget: string;
  tripType: string;
  itinerary?: any[];
}): DailyCost[] {
  const { days, budget, tripType } = params;
  
  const budgetMultipliers: Record<string, number> = {
    bronze: 0.6,
    gold: 1.0,
    platinum: 2.5
  };
  const multiplier = budgetMultipliers[budget] || 1.0;

  const tripTypeMultipliers: Record<string, number> = {
    family: 1.2,
    solo: 0.8,
    friends: 1.1,
   couple: 1.0
  };
  const tripMultiplier = tripTypeMultipliers[tripType] || 1.0;

  const dailyCosts: DailyCost[] = [];

  for (let day = 1; day <= days; day++) {
    // First and last days typically have lower activity costs
   const isFirstOrLastDay = day === 1 || day === days;
   const activityFactor = isFirstOrLastDay ? 0.6 : 1.0;

   const transport = 0; // Already counted in main budget
   const food = Math.round(800 * multiplier * tripMultiplier);
   const activities = Math.round(500 * multiplier * tripMultiplier * activityFactor);
    
    dailyCosts.push({
      day,
     transport,
      food,
      activities,
      dailyTotal: food + activities
    });
  }

  return dailyCosts;
}

/**
 * Get money-saving tips based on budget and trip type
 */
export function getMoneySavingTips(params: {
  budget: string;
  tripType: string;
  days: number;
  travelMode: string;
}): string[] {
  const { budget, tripType, days, travelMode } = params;
  const tips: string[] = [];

  // Budget-specific tips
  if (budget === 'bronze') {
    tips.push(
      'Book trains instead of flights to save up to 60%',
      'Try local eateries and street food for authentic meals at half the price',
      'Use public transport or shared cabs within the city',
      'Look for free walking tours and no-entry-fee attractions',
      'Consider hostels or homestays over hotels'
    );
  } else if (budget === 'gold') {
    tips.push(
      'Book flights 2-3 weeks in advance for better prices',
      'Combo meals at restaurants offer better value',
      'Purchase attraction tickets online for discounts',
      'Use ride-sharing apps for inter-city travel'
    );
  } else if (budget === 'platinum') {
    tips.push(
      'Consider premium train classes for scenic routes',
      'Fine dining experiences are worth the splurge',
      'Private guided tours provide personalized experiences',
      'Luxury hotels often include complimentary activities'
    );
  }

  // Trip type specific tips
  if (tripType === 'family') {
    tips.push(
      'Family packages at hotels often include free meals for kids',
      'Group discounts available at most attractions for 4+ people',
      'Self-catering accommodations can reduce meal costs'
    );
  } else if (tripType === 'solo') {
    tips.push(
      'Hostels are great for meeting other travelers and sharing costs',
      'Free walking tours are perfect for solo exploration',
      'Many restaurants have single-portion options'
    );
  } else if (tripType === 'friends') {
    tips.push(
      'Split cab fares and accommodation costs among the group',
      'Group activities like adventure sports get discounted rates',
      'Cooking together in homestays saves money'
    );
  } else if (tripType === 'couple') {
    tips.push(
      'Honeymoon packages often include romantic dinners and spa treatments',
      'Sunset viewpoints and beaches are free romantic spots',
      'Couple massages and spa packages offer better value'
    );
  }

  // Duration-based tips
  if (days >= 5) {
    tips.push(
      'Weekly hotel rentals often have discounted nightly rates',
      'Multi-day attraction passes save money on multiple visits',
      'Longer stays allow you to cook some meals yourself'
    );
  }

  // Travel mode tips
  if (travelMode === 'flight') {
    tips.push(
      'Book early morning or late night flights for lower fares',
      'Tuesday and Wednesday flights are typically cheaper',
      'Compare nearby airports for better deals'
    );
  } else if (travelMode === 'train') {
    tips.push(
      'Book AC class for overnight journeys to save on hotel night',
      'Tatkal booking opens 1 day before for last-minute plans',
      'Senior citizens get concessions on train fares'
    );
  }

  return tips.slice(0, 5); // Return top 5 tips
}

/**
 * Compare actual spending with average traveler budgets
 */
export function compareWithAverage(params: {
  totalBudget: number;
  days: number;
  budget: string;
}): {
  yourBudget: number;
  averageBudget: number;
  percentage: number;
  isAffordable: boolean;
} {
  const { totalBudget, days, budget } = params;
  
  // Average daily budgets by category (in INR)
  const averageDailyBudgets: Record<string, number> = {
    bronze: 2000,
    gold: 4000,
    platinum: 10000
  };

  const averageBudget = averageDailyBudgets[budget] * days;
  const percentage = Math.round((totalBudget / averageBudget) * 100);
  const isAffordable = totalBudget <= averageBudget * 1.2; // Within 20% of average

  return {
    yourBudget: totalBudget,
    averageBudget: Math.round(averageBudget),
    percentage,
    isAffordable
  };
}
