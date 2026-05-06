import { describe, expect, it } from 'vitest';
import { generateSmartMockPlan } from '../aiTravelPlanner';

describe('generateSmartMockPlan contract', () => {
  it('returns valid trip plan structure with required fields', () => {
    const plan = generateSmartMockPlan({
      fromCity: 'Delhi',
      toCity: 'Jaipur',
      days: 3,
      travelMode: 'any',
      tripType: 'family',
      budget: 'gold',
      distanceKm: 280,
    });

    expect(Array.isArray(plan.transportOptions)).toBe(true);
    expect(Array.isArray(plan.hotelOptions)).toBe(true);
    expect(Array.isArray(plan.itinerary)).toBe(true);
    expect(plan.itinerary.length).toBe(3);

    expect(typeof plan.estimatedBudget.transport).toBe('number');
    expect(typeof plan.estimatedBudget.hotels).toBe('number');
    expect(typeof plan.estimatedBudget.food).toBe('number');
    expect(typeof plan.estimatedBudget.activities).toBe('number');
    expect(typeof plan.estimatedBudget.total).toBe('number');

    if (plan.transportOptions.length > 0) {
      const first = plan.transportOptions[0];
      expect(first.id).toBeTruthy();
      expect(first.mode).toBeTruthy();
      expect(first.price).toBeGreaterThan(0);
      expect(first.duration).toBeTruthy();
    }
  });
});
