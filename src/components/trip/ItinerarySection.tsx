import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarIcon } from '@/components/icons/TravelIcons';
import { cn } from '@/lib/utils';

const fullItinerary = [
  {
    day: 1,
    theme: 'Arrival & Heritage',
    activities: [
      { time: '06:30 AM', activity: 'Depart from origin city', icon: '✈️', transport: '', cost: '' },
      { time: '09:00 AM', activity: 'Arrive & transfer to hotel', icon: '🏨', transport: 'Cab ₹150', cost: '₹150' },
      { time: '10:30 AM', activity: 'Check-in & freshen up', icon: '🧳', transport: '', cost: '' },
      { time: '12:00 PM', activity: 'Lunch at local restaurant', icon: '🍽️', transport: '', cost: '₹300' },
      { time: '02:00 PM', activity: 'City Palace visit', icon: '🏰', transport: 'Auto ₹80', cost: '₹280' },
      { time: '05:00 PM', activity: 'Local market exploration', icon: '🛍️', transport: 'Walking', cost: '' },
      { time: '07:30 PM', activity: 'Traditional dinner', icon: '🍛', transport: 'Auto ₹60', cost: '₹400' },
    ],
  },
  {
    day: 2,
    theme: 'Culture & Adventure',
    activities: [
      { time: '06:00 AM', activity: 'Early morning temple visit', icon: '🕌', transport: 'Auto ₹50', cost: '₹50' },
      { time: '08:00 AM', activity: 'Breakfast at hotel', icon: '☕', transport: '', cost: '' },
      { time: '09:00 AM', activity: 'Heritage Walk Trail', icon: '🚶', transport: 'Walking', cost: '₹500' },
      { time: '12:00 PM', activity: 'Lunch at heritage café', icon: '🍽️', transport: '', cost: '₹350' },
      { time: '01:30 PM', activity: 'National Museum', icon: '🏛️', transport: 'Metro ₹30', cost: '₹130' },
      { time: '04:00 PM', activity: 'Sunset Point Viewpoint', icon: '🌅', transport: 'Cab ₹200', cost: '₹250' },
      { time: '07:00 PM', activity: 'Street food exploration', icon: '🥘', transport: 'Auto ₹40', cost: '₹200' },
    ],
  },
  {
    day: 3,
    theme: 'Nature & Departure',
    activities: [
      { time: '06:00 AM', activity: 'Wildlife Sanctuary safari', icon: '🦁', transport: 'Cab ₹350', cost: '₹650' },
      { time: '10:00 AM', activity: 'Back to hotel, brunch', icon: '🍳', transport: '', cost: '₹250' },
      { time: '11:30 AM', activity: 'Souvenir shopping', icon: '🎁', transport: 'Auto ₹40', cost: '₹40' },
      { time: '01:00 PM', activity: 'Hotel checkout', icon: '🧳', transport: '', cost: '' },
      { time: '02:00 PM', activity: 'Light lunch', icon: '🍽️', transport: '', cost: '₹200' },
      { time: '03:30 PM', activity: 'Transfer to station/airport', icon: '🚕', transport: 'Cab ₹150', cost: '₹150' },
      { time: '05:00 PM', activity: 'Departure', icon: '👋', transport: '', cost: '' },
    ],
  },
  {
    day: 4,
    theme: 'Extended: Adventure Day',
    activities: [
      { time: '08:00 AM', activity: 'Adventure Park & Zipline', icon: '🎢', transport: 'Cab ₹250', cost: '₹1,050' },
      { time: '12:00 PM', activity: 'Lunch near park', icon: '🍽️', transport: '', cost: '₹300' },
      { time: '02:00 PM', activity: 'Nearby waterfall/nature spot', icon: '🏞️', transport: 'Cab ₹200', cost: '₹200' },
      { time: '05:00 PM', activity: 'Return to hotel & relax', icon: '🏨', transport: '', cost: '' },
      { time: '07:30 PM', activity: 'Farewell dinner', icon: '🍷', transport: 'Auto ₹60', cost: '₹500' },
    ],
  },
  {
    day: 5,
    theme: 'Extended: Hidden Gems',
    activities: [
      { time: '07:00 AM', activity: 'Sunrise photography walk', icon: '📸', transport: 'Walking', cost: '' },
      { time: '09:00 AM', activity: 'Breakfast at local spot', icon: '☕', transport: '', cost: '₹150' },
      { time: '10:00 AM', activity: 'Off-beat temple/ruins', icon: '🏚️', transport: 'Cab ₹300', cost: '₹400' },
      { time: '01:00 PM', activity: 'Traditional thali lunch', icon: '🍛', transport: '', cost: '₹250' },
      { time: '03:00 PM', activity: 'Free time / rest', icon: '😴', transport: '', cost: '' },
      { time: '05:00 PM', activity: 'Evening lake/garden walk', icon: '🌳', transport: 'Auto ₹50', cost: '₹50' },
    ],
  },
];

interface ItinerarySectionProps {
  days: number;
  tripType: string;
  itinerary?: {
    day: number;
    theme: string;
    activities: {
      time: string;
      activity: string;
      icon: string;
      transport: string;
      cost: string;
    }[];
  }[];
}

const ItinerarySection: React.FC<ItinerarySectionProps> = ({ days, tripType, itinerary }) => {
  const sourceItinerary = itinerary && itinerary.length > 0 ? itinerary : fullItinerary;
  const visibleItinerary = sourceItinerary.slice(0, Math.min(days, sourceItinerary.length));

  return (
    <Card variant="glass">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <CalendarIcon className="w-5 h-5 text-primary" />
          AI-Crafted {days}-Day Itinerary
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Optimized for {tripType} travel • Sorted by proximity & opening hours
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
          {visibleItinerary.map((day, dayIdx) => (
            <div key={day.day} className="relative">
              {/* Day header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl gradient-sunset flex items-center justify-center text-sm font-bold text-primary-foreground shadow-md">
                  D{day.day}
                </div>
                <div>
                  <h4 className="font-display font-bold text-lg">Day {day.day}</h4>
                  <p className="text-sm text-muted-foreground">{day.theme}</p>
                </div>
              </div>

              {/* Timeline */}
              <div className="ml-5 pl-6 border-l-2 border-primary/20 space-y-0">
                {day.activities.map((act, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "relative pb-4 last:pb-0 group"
                    )}
                  >
                    {/* Timeline dot */}
                    <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-background border-2 border-primary/40 group-hover:border-primary group-hover:bg-primary/10 transition-all" />
                    
                    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors -ml-1">
                      <span className="text-lg">{act.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium">{act.activity}</p>
                            {act.transport && (
                              <p className="text-xs text-muted-foreground mt-0.5">🚗 {act.transport}</p>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs font-medium text-primary bg-primary/5 px-2 py-0.5 rounded-md">
                              {act.time}
                            </span>
                            {act.cost && (
                              <p className="text-xs text-muted-foreground mt-0.5">{act.cost}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {dayIdx < visibleItinerary.length - 1 && (
                <div className="border-b border-border/50 mt-4" />
              )}
            </div>
          ))}
        </div>

        {days > sourceItinerary.length && (
          <div className="mt-6 p-4 rounded-xl bg-muted/50 text-center">
            <p className="text-sm text-muted-foreground">
              📌 Days {sourceItinerary.length + 1}-{days} can be customized based on your preferences
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ItinerarySection;
