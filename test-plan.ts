import { generateTripPlan } from './src/services/aiTravelPlanner.ts';

async function run() {
  console.log('Starting...');
  try {
    const res = await generateTripPlan({
      fromCity: 'Hyderabad',
      toCity: 'Gujarat',
      days: 3,
      travelMode: 'any',
      tripType: 'family',
      budget: 'gold'
    });
    console.log(JSON.stringify(res, null, 2));
    console.log('Done!');
  } catch(e) {
    console.error('Error:', e);
  }
}
run().catch(console.error);
