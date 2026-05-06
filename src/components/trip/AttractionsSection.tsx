import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPinIcon } from '@/components/icons/TravelIcons';

const mockAttractions = [
  { name: 'City Palace', category: 'Monument', ticket: '₹200', ticketNum: 200, duration: '2-3 hours', rating: 4.8, timing: '9:30 AM - 5:00 PM', closedDay: 'None', localTransport: 'Auto ₹80 / Cab ₹150', bestTime: 'Morning', icon: '🏰' },
  { name: 'National Museum', category: 'Museum', ticket: '₹100', ticketNum: 100, duration: '1-2 hours', rating: 4.5, timing: '10:00 AM - 6:00 PM', closedDay: 'Monday', localTransport: 'Metro ₹30 / Auto ₹60', bestTime: 'Afternoon', icon: '🏛️' },
  { name: 'Heritage Walk Trail', category: 'Experience', ticket: '₹500', ticketNum: 500, duration: '3 hours', rating: 4.9, timing: '7:00 AM - 10:00 AM', closedDay: 'None', localTransport: 'Walking tour', bestTime: 'Early Morning', icon: '🚶' },
  { name: 'Ancient Temple Complex', category: 'Temple', ticket: 'Free', ticketNum: 0, duration: '1-2 hours', rating: 4.7, timing: '5:00 AM - 9:00 PM', closedDay: 'None', localTransport: 'Auto ₹50 / Bus ₹15', bestTime: 'Morning / Evening', icon: '🕌' },
  { name: 'Sunset Point Viewpoint', category: 'Nature', ticket: '₹50', ticketNum: 50, duration: '1 hour', rating: 4.6, timing: '4:00 PM - 7:00 PM', closedDay: 'None', localTransport: 'Cab ₹200', bestTime: 'Evening', icon: '🌅' },
  { name: 'Local Bazaar & Market', category: 'Shopping', ticket: 'Free', ticketNum: 0, duration: '2-3 hours', rating: 4.4, timing: '10:00 AM - 10:00 PM', closedDay: 'None', localTransport: 'Auto ₹40', bestTime: 'Evening', icon: '🛍️' },
  { name: 'Wildlife Sanctuary', category: 'Nature', ticket: '₹300', ticketNum: 300, duration: '3-4 hours', rating: 4.3, timing: '6:00 AM - 5:00 PM', closedDay: 'Tuesday', localTransport: 'Cab ₹350', bestTime: 'Morning', icon: '🦁' },
  { name: 'Adventure Park & Zipline', category: 'Adventure', ticket: '₹800', ticketNum: 800, duration: '2-3 hours', rating: 4.5, timing: '9:00 AM - 6:00 PM', closedDay: 'None', localTransport: 'Cab ₹250', bestTime: 'Morning', icon: '🎢' },
];

function buildCityFallbackAttractions(city: string) {
  const cityName = city?.trim() || 'Destination';
  return [
    { name: `${cityName} Heritage Landmark`, category: 'Monument', ticket: '₹150', ticketNum: 150, duration: '2-3 hours', rating: 4.5, timing: '9:00 AM - 5:30 PM', closedDay: 'None', localTransport: 'Auto ₹80 / Cab ₹150', bestTime: 'Morning', icon: '🏛️' },
    { name: `${cityName} Central Museum`, category: 'Museum', ticket: '₹100', ticketNum: 100, duration: '1-2 hours', rating: 4.3, timing: '10:00 AM - 6:00 PM', closedDay: 'Monday', localTransport: 'Auto ₹60', bestTime: 'Afternoon', icon: '🖼️' },
    { name: `${cityName} Old Market`, category: 'Shopping', ticket: 'Free', ticketNum: 0, duration: '2-3 hours', rating: 4.4, timing: '10:00 AM - 10:00 PM', closedDay: 'None', localTransport: 'Auto ₹50', bestTime: 'Evening', icon: '🛍️' },
    { name: `${cityName} Riverside / Lake View`, category: 'Nature', ticket: '₹50', ticketNum: 50, duration: '1-2 hours', rating: 4.2, timing: '4:00 PM - 7:00 PM', closedDay: 'None', localTransport: 'Cab ₹180', bestTime: 'Evening', icon: '🌅' },
  ];
}

interface AttractionsSectionProps {
  toCity: string;
  attractions?: {
    name: string;
    category: string;
    ticket: string;
    ticketNum: number;
    duration: string;
    rating: number;
    timing: string;
    closedDay: string;
    localTransport: string;
    bestTime: string;
    icon: string;
  }[];
}

const AttractionsSection: React.FC<AttractionsSectionProps> = ({ toCity, attractions }) => {
  const visibleAttractions = attractions && attractions.length > 0 ? attractions : buildCityFallbackAttractions(toCity || 'Destination');
  const totalTicketCost = visibleAttractions.reduce((sum, a) => sum + (a.ticketNum || 0), 0);

  return (
    <Card variant="glass">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="flex items-center gap-2 text-xl">
            <MapPinIcon className="w-5 h-5 text-accent" />
            Top Attractions in {toCity || 'Destination'}
          </CardTitle>
          <span className="text-sm bg-accent/10 text-accent px-3 py-1 rounded-full font-medium">
            {visibleAttractions.length} places • Total tickets: ₹{totalTicketCost.toLocaleString()}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-3">
          {visibleAttractions.map((attraction) => (
            <div key={attraction.name} className="p-4 rounded-xl bg-muted/30 hover:bg-muted/60 transition-all border border-transparent hover:border-border group">
              <div className="flex items-start gap-3">
                <span className="text-2xl mt-0.5">{attraction.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-semibold group-hover:text-primary transition-colors">{attraction.name}</p>
                      <p className="text-xs text-muted-foreground">{attraction.category}</p>
                    </div>
                    <span className="text-sm font-bold text-primary whitespace-nowrap">{attraction.ticket}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                    <span>⏱️ {attraction.duration}</span>
                    <span>⭐ {attraction.rating}</span>
                    <span>🕐 {attraction.timing}</span>
                    <span>🌤️ {attraction.bestTime}</span>
                    {attraction.closedDay !== 'None' && (
                      <span className="text-destructive col-span-2">🚫 Closed on {attraction.closedDay}</span>
                    )}
                  </div>
                  
                  <p className="text-xs text-muted-foreground mt-2 pt-2 border-t border-border/50">
                    🚗 {attraction.localTransport}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default AttractionsSection;
export { mockAttractions };
