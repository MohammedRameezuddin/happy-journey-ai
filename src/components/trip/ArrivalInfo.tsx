import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { MapPinIcon } from '@/components/icons/TravelIcons';

interface ArrivalInfoProps {
  toCity: string;
  travelMode: string;
}

const arrivalPoints: Record<string, { name: string; type: string; icon: string }> = {
  flight: { name: 'International Airport', type: 'Airport', icon: '✈️' },
  train: { name: 'Junction Railway Station', type: 'Railway Station', icon: '🚂' },
  bus: { name: 'Central Bus Stand (ISBT)', type: 'Bus Stand', icon: '🚌' },
  cab: { name: 'Door-to-door pickup', type: 'Your Location', icon: '🚗' },
  any: { name: 'International Airport', type: 'Airport (Recommended)', icon: '✈️' },
};

const ArrivalInfo: React.FC<ArrivalInfoProps> = ({ toCity, travelMode }) => {
  const arrival = arrivalPoints[travelMode] || arrivalPoints.any;

  return (
    <Card variant="glass" className="border-l-4 border-l-accent">
      <CardContent className="py-4">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="text-3xl">{arrival.icon}</span>
          <div className="flex-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Arrival Point</p>
            <p className="font-display font-bold text-lg">{toCity} {arrival.name}</p>
            <p className="text-sm text-muted-foreground">{arrival.type} • Local transport available from here</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs bg-accent/10 text-accent px-3 py-1.5 rounded-full font-medium">
            <MapPinIcon className="w-3.5 h-3.5" />
            Starting point for local travel
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ArrivalInfo;
