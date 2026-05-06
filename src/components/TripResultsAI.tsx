import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TripFormData } from './TripPlannerForm';
import TransportSection from './trip/TransportSection';
import ArrivalInfo from './trip/ArrivalInfo';
import HotelSection from './trip/HotelSection';
import AttractionsSection from './trip/AttractionsSection';
import ItinerarySection from './trip/ItinerarySection';
import CostSummary from './trip/CostSummary';
import SmartTips from './trip/SmartTips';
import { generateTripPlan, fetchCityAttractions, type TripPlan, type AttractionCard } from '@/services/aiTravelPlanner';
import { calculateTripBudget, getMoneySavingTips } from '@/services/costCalculator';
import { getDistanceBetweenCities, getWeatherInfo } from '@/services/locationService';
import { saveTrip, type SavedTrip } from '@/services/databaseService';
import { Loader2, Sparkles, MapPin, Clock, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface TripResultsProps {
  tripData: TripFormData;
  onBack: () => void;
}

const TripResults: React.FC<TripResultsProps> = ({ tripData, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [generatingStep, setGeneratingStep] = useState(0);
  const [tripPlan, setTripPlan] = useState<TripPlan | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [weather, setWeather] = useState<any>(null);
  const [attractions, setAttractions] = useState<AttractionCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [selectedTransportId, setSelectedTransportId] = useState<string | null>('f1');
  const [selectedHotelId, setSelectedHotelId] = useState<string | null>('h3');
  const [selectedTransportPrice, setSelectedTransportPrice] = useState(4500);
  const [selectedHotelPrice, setSelectedHotelPrice] = useState(2500);

  // Generate AI-powered trip plan
  useEffect(() => {
 const generatePlan = async () => {
  try {
     setLoading(true);
     setError(null);
     
     // Validate input data
   if (!tripData.fromCity || !tripData.toCity) {
      throw new Error('Please enter both departure and destination cities');
    }
    
   if (tripData.fromCity === tripData.toCity) {
      throw new Error('Departure and destination must be different cities');
    }
     
     // Step 1: Get distance and location info(with timeout)
     setGeneratingStep(1);
  const distanceInfo: any = await Promise.race([
       getDistanceBetweenCities(tripData.fromCity, tripData.toCity),
      new Promise((_, reject) => 
         setTimeout(() => reject(new Error('Distance calculation timeout')), 5000)
      )
    ]).catch(err => {
   console.warn('Distance calculation failed:', err);
    return null;
    });
     
   if (distanceInfo) {
      setDistance((distanceInfo as any).distanceKm);
    }

     // Step 2: Get weather information (with timeout)
     setGeneratingStep(2);
   const weatherInfo = await Promise.race([
       getWeatherInfo(tripData.toCity),
      new Promise((_, reject) => 
         setTimeout(() => reject(new Error('Weather fetch timeout')), 5000)
      )
    ]).catch(err => {
    console.warn('Weather fetch failed:', err);
    return null;
    });
     
   if (weatherInfo) {
      setWeather(weatherInfo);
    }

     // Step 3: Generate AI trip plan (with timeout)
     setGeneratingStep(3);
     const attractionsPromise = Promise.race([
       fetchCityAttractions(tripData.toCity),
       new Promise<AttractionCard[]>((_, reject) =>
         setTimeout(() => reject(new Error('Attractions fetch timeout')), 10000)
       )
     ]).catch(err => {
       console.warn('Attractions fetch failed:', err);
       return [] as AttractionCard[];
     });

  const planResult = await Promise.race([
        generateTripPlan(tripData),
       new Promise((_, reject) => 
          setTimeout(() => reject(new Error('AI generation timeout')), 15000)
       )
     ]).catch(err => {
   console.error('AI generation failed:', err);
     return null;
    });
    
   // Get the plan - either from result or retry
  let finalPlan: TripPlan | null = planResult;
   
  if (!finalPlan) {
 console.warn('First attempt failed, retrying...');
   const retryPlan = await generateTripPlan(tripData).catch(() => null);
    if (!retryPlan) {
      // Don't throw - just show error and continue
     console.error('Could not generate AI itinerary, using fallback');
      setError('AI generation failed. Showing basic trip information.');
      // Create a minimal fallback plan
     finalPlan = {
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
    } else {
      finalPlan = retryPlan;
    }
   }
   
   if (finalPlan) {
    setTripPlan(finalPlan);
    const fetchedAttractions = await attractionsPromise;
    if (fetchedAttractions.length > 0) {
      setAttractions(fetchedAttractions);
    } else if (finalPlan.attractions && finalPlan.attractions.length > 0) {
      setAttractions(finalPlan.attractions);
    }

     // Set initial selections from finalPlan (not state)
   if (finalPlan.transportOptions && finalPlan.transportOptions.length > 0) {
      setSelectedTransportId(finalPlan.transportOptions[0].id);
      setSelectedTransportPrice(finalPlan.transportOptions[0].price);
    }
   if (finalPlan.hotelOptions && finalPlan.hotelOptions.length > 0) {
      setSelectedHotelId(finalPlan.hotelOptions[0].id);
      setSelectedHotelPrice(finalPlan.hotelOptions[0].pricePerNight);
    }
   }

    setGeneratingStep(4);
   } catch (err: any) {
   console.error('Error generating trip plan:', err);
    setError(err.message || 'Failed to generate trip plan. Please try again.');
    setTripPlan(null);
   } finally {
    setTimeout(() => setLoading(false), 500);
   }
 };

 generatePlan();
}, [tripData]);

  // Save trip handler
  const handleSaveTrip = async () => {
    if (!tripPlan) return;

   const savedTrip: SavedTrip = {
      from_city: tripData.fromCity,
      to_city: tripData.toCity,
      days: tripData.days,
     travel_mode: tripData.travelMode,
     trip_type: tripData.tripType,
      budget: tripData.budget,
     transport_data: tripPlan.transportOptions.find(o => o.id === selectedTransportId),
      hotel_data: tripPlan.hotelOptions.find(h => h.id === selectedHotelId),
      itinerary_data: tripPlan.itinerary,
      total_budget: calculateTripBudget({
        ...tripData,
        selectedTransportPrice,
        selectedHotelPricePerNight: selectedHotelPrice
      }).total
    };

   const result = await saveTrip(savedTrip);
    if (result.success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Calculate budget with distance
  const budget = calculateTripBudget({
    ...tripData,
    selectedTransportPrice,
    selectedHotelPricePerNight: selectedHotelPrice,
    distanceKm: distance || 500
  });

  const moneyTips = getMoneySavingTips(tripData);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full">
          <CardContent className="pt-8">
            <div className="space-y-6">
              <div className="text-center space-y-4">
                <div className="flex justify-center">
                  <div className="relative">
                    <Loader2 className="w-16 h-16 text-primary animate-spin" />
                    <Sparkles className="w-6 h-6 text-accent absolute -top-2 -right-2 animate-pulse" />
                  </div>
                </div>
                
                <div>
                  <h2 className="text-2xl font-display font-bold mb-2">
                    Crafting Your Perfect Trip...
                  </h2>
                  <p className="text-muted-foreground">
                    AI is analyzing {tripData.toCity} and creating personalized recommendations
                  </p>
                </div>

                {/* Progress Steps */}
                <div className="space-y-3 pt-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      generatingStep >= 1 ? 'bg-primary' : 'bg-muted'
                    }`}>
                      {generatingStep > 1 ? (
                        <CheckCircle2 className="w-4 h-4 text-primary-foreground" />
                      ) : (
                        <span className="text-xs text-primary-foreground font-bold">1</span>
                      )}
                    </div>
                    <span className={generatingStep >= 1 ? 'text-foreground' : 'text-muted-foreground'}>
                      Calculating distance & location data
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      generatingStep >= 2 ? 'bg-primary' : 'bg-muted'
                    }`}>
                      {generatingStep > 2 ? (
                        <CheckCircle2 className="w-4 h-4 text-primary-foreground" />
                      ) : (
                        <span className="text-xs text-primary-foreground font-bold">2</span>
                      )}
                    </div>
                    <span className={generatingStep >= 2 ? 'text-foreground' : 'text-muted-foreground'}>
                      Fetching real-time weather information
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      generatingStep >= 3 ? 'bg-primary' : 'bg-muted'
                    }`}>
                      {generatingStep > 3 ? (
                        <CheckCircle2 className="w-4 h-4 text-primary-foreground" />
                      ) : (
                        <span className="text-xs text-primary-foreground font-bold">3</span>
                      )}
                    </div>
                    <span className={generatingStep >= 3 ? 'text-foreground' : 'text-muted-foreground'}>
                      Generating AI-powered itinerary
                    </span>
                  </div>

                  <Progress value={(generatingStep / 4) * 100} className="mt-4" />
                </div>

                {/* Fun facts while waiting */}
                {distance && (
                  <Alert className="mt-6 bg-primary/5 border-primary/20">
                    <MapPin className="h-4 w-4 text-primary" />
                    <AlertDescription className="text-sm">
                      <strong>Did you know?</strong> {tripData.fromCity} is approximately {distance} km from {tripData.toCity}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!tripPlan) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <h2 className="text-xl font-bold">Unable to generate trip plan</h2>
              <p className="text-muted-foreground">{error || 'An error occurred'}</p>
              <Button onClick={onBack}>Back to Planning</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

 return (
    <div className="min-h-screen bg-muted/20 pt-24 pb-16">
      <div className="container mx-auto px-4">
        {/* Header with actions */}
        <div className="mb-8 space-y-4">
          <Button variant="ghost" onClick={onBack} className="mb-4 hover:bg-muted">
            ← Back to Planning
          </Button>
          
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-3xl md:text-4xl font-display font-bold">
                  <span className="text-gradient-sunset">{tripData.fromCity}</span> → <span className="text-gradient-sunset">{tripData.toCity}</span>
                </h1>
                {weather && (
                  <Badge variant="secondary" className="px-3 py-1">
                    🌤️ {weather.temperature}°C • {weather.condition}
                  </Badge>
                )}
                {distance && (
                  <Badge variant="outline" className="px-3 py-1">
                    📍 {distance} km away
                  </Badge>
                )}
              </div>
              
              <div className="flex gap-2 flex-wrap">
                <Badge className="px-3 py-1">
                  📅 {tripData.days} Days
                </Badge>
                <Badge variant="secondary" className="capitalize">
                  👥 {tripData.tripType}
                </Badge>
                <Badge variant="outline" className="capitalize">
                  💰 {tripData.budget}
                </Badge>
                <Badge variant="secondary">
                  ✈️ {tripData.travelMode === 'any' ? 'All Modes' : tripData.travelMode}
                </Badge>
              </div>
            </div>

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={handleSaveTrip}
                disabled={saved}
                className={saved ? 'bg-green-50 text-green-700 border-green-200' : ''}
              >
                {saved ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Saved!
                  </>
                ) : (
                  <>💾 Save Trip</>
                )}
              </Button>
            </div>
          </div>

          <p className="text-muted-foreground">
            Complete AI-generated trip plan with transport, hotels, attractions & day-wise itinerary
          </p>
        </div>

        {/* Error alert if any */}
        {error && (
          <Alert className="mb-6 bg-yellow-50 border-yellow-200">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Transport */}
            <TransportSection
              fromCity={tripData.fromCity}
              toCity={tripData.toCity}
              selectedId={selectedTransportId}
              onSelect={(opt) => {
                setSelectedTransportId(opt.id);
                setSelectedTransportPrice(opt.price);
              }}
              options={tripPlan.transportOptions}
            />

            {/* Arrival Point */}
            <ArrivalInfo toCity={tripData.toCity} travelMode={tripData.travelMode} />

            {/* Hotels */}
            <HotelSection
              days={tripData.days}
              budget={tripData.budget}
              toCity={tripData.toCity}
              selectedId={selectedHotelId}
              onSelect={(hotel) => {
                setSelectedHotelId(hotel.id);
                setSelectedHotelPrice(hotel.pricePerNight);
              }}
              hotels={tripPlan.hotelOptions}
            />

            {/* Attractions */}
            <AttractionsSection toCity={tripData.toCity} attractions={attractions.length > 0 ? attractions : tripPlan.attractions} />

            {/* Itinerary */}
            <ItinerarySection 
              days={tripData.days} 
             tripType={tripData.tripType}
              itinerary={tripPlan.itinerary}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <CostSummary
              days={tripData.days}
              budget={tripData.budget}
             tripType={tripData.tripType}
              selectedTransportPrice={selectedTransportPrice}
              selectedHotelPrice={selectedHotelPrice}
              customBudget={budget}
            />
            
            <SmartTips
             tripType={tripData.tripType}
              budget={tripData.budget}
              toCity={tripData.toCity}
              customTips={moneyTips}
            />

            {/* Money Saving Tips Card */}
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  💡 Money-Saving Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {moneyTips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span className="text-muted-foreground">{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripResults;
