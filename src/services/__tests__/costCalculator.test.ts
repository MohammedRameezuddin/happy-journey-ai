import { describe, expect, it } from 'vitest';
import { calculateTripBudget } from '../costCalculator';

describe('calculateTripBudget', () => {
  it('returns a complete, positive budget breakdown', () => {
    const budget = calculateTripBudget({
      fromCity: 'Delhi',
      toCity: 'Jaipur',
      days: 3,
      travelMode: 'train',
      tripType: 'family',
      budget: 'gold',
      selectedTransportPrice: 1500,
      selectedHotelPricePerNight: 2800,
      distanceKm: 280,
    });

    expect(budget.transport).toBeGreaterThan(0);
    expect(budget.accommodation).toBeGreaterThan(0);
    expect(budget.food).toBeGreaterThan(0);
    expect(budget.activities).toBeGreaterThan(0);
    expect(budget.localTransport).toBeGreaterThan(0);
    expect(budget.miscellaneous).toBeGreaterThan(0);
    expect(budget.total).toBeGreaterThan(0);
  });

  it('increases total budget for longer distance when transport is not preselected', () => {
    const shortTrip = calculateTripBudget({
      fromCity: 'Delhi',
      toCity: 'Jaipur',
      days: 4,
      travelMode: 'bus',
      tripType: 'friends',
      budget: 'gold',
      selectedTransportPrice: 0,
      selectedHotelPricePerNight: 2500,
      distanceKm: 250,
    });

    const longTrip = calculateTripBudget({
      fromCity: 'Delhi',
      toCity: 'Goa',
      days: 4,
      travelMode: 'bus',
      tripType: 'friends',
      budget: 'gold',
      selectedTransportPrice: 0,
      selectedHotelPricePerNight: 2500,
      distanceKm: 1800,
    });

    expect(longTrip.transport).toBeGreaterThan(shortTrip.transport);
    expect(longTrip.total).toBeGreaterThan(shortTrip.total);
  });
});
