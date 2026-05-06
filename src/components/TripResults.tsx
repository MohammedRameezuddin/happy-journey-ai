import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { TripFormData } from './TripPlannerForm';
import TransportSection from './trip/TransportSection';
import ArrivalInfo from './trip/ArrivalInfo';
import HotelSection from './trip/HotelSection';
import AttractionsSection from './trip/AttractionsSection';
import ItinerarySection from './trip/ItinerarySection';
import CostSummary from './trip/CostSummary';
import SmartTips from './trip/SmartTips';

interface TripResultsProps {
  tripData: TripFormData;
  onBack: () => void;
}

const TripResults: React.FC<TripResultsProps> = ({ tripData, onBack }) => {
  const [selectedTransportId, setSelectedTransportId] = useState<string | null>('f1');
  const [selectedHotelId, setSelectedHotelId] = useState<string | null>('h3');
  const [selectedTransportPrice, setSelectedTransportPrice] = useState(4500);
  const [selectedHotelPrice, setSelectedHotelPrice] = useState(2500);

  return (
    <div className="min-h-screen bg-muted/20 pt-24 pb-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" onClick={onBack} className="mb-4 hover:bg-muted">
            ← Back to Planning
          </Button>
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="text-3xl md:text-4xl font-display font-bold">
              Your Trip: <span className="text-gradient-sunset">{tripData.fromCity} → {tripData.toCity}</span>
            </h1>
            <div className="flex gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full gradient-sunset text-primary-foreground text-sm font-medium">
                {tripData.days} Days
              </span>
              <span className="px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm font-medium capitalize">
                {tripData.tripType}
              </span>
              <span className="px-3 py-1 rounded-full bg-accent text-accent-foreground text-sm font-medium capitalize">
                {tripData.budget}
              </span>
            </div>
          </div>
          <p className="text-muted-foreground mt-2">
            Complete trip plan with transport, hotels, attractions & day-wise itinerary
          </p>
        </div>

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
            />

            {/* Attractions */}
            <AttractionsSection toCity={tripData.toCity} />

            {/* Itinerary */}
            <ItinerarySection days={tripData.days} tripType={tripData.tripType} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <CostSummary
              days={tripData.days}
              budget={tripData.budget}
              tripType={tripData.tripType}
              selectedTransportPrice={selectedTransportPrice}
              selectedHotelPrice={selectedHotelPrice}
            />
            <SmartTips
              tripType={tripData.tripType}
              budget={tripData.budget}
              toCity={tripData.toCity}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripResults;
