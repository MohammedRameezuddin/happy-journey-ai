import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HotelIcon } from '@/components/icons/TravelIcons';
import { cn } from '@/lib/utils';

interface Hotel {
  id: string;
  name: string;
  category: string;
  pricePerNight: number;
  rating: number;
  reviews: number;
  amenities: string[];
  location: string;
  distanceFromCenter: string;
  image: string;
  tag: string;
  budget: 'bronze' | 'gold' | 'platinum';
}

const mockHotels: Hotel[] = [
  { id: 'h1', name: 'Backpackers Haven', category: 'Hostel', pricePerNight: 600, rating: 4.1, reviews: 342, amenities: ['WiFi', 'AC', 'Locker'], location: 'Near Railway Station', distanceFromCenter: '1.2 km', image: '🏠', tag: 'Budget Pick', budget: 'bronze' },
  { id: 'h2', name: 'City Comfort Inn', category: 'Budget Hotel', pricePerNight: 1200, rating: 3.9, reviews: 567, amenities: ['WiFi', 'AC', 'TV', 'Room Service'], location: 'City Center', distanceFromCenter: '0.5 km', image: '🏨', tag: '', budget: 'bronze' },
  { id: 'h3', name: 'Royal Heritage Resort', category: '3-Star Hotel', pricePerNight: 2500, rating: 4.3, reviews: 891, amenities: ['WiFi', 'AC', 'Pool', 'Restaurant', 'Gym'], location: 'Heritage Area', distanceFromCenter: '2.1 km', image: '🏰', tag: 'Popular', budget: 'gold' },
  { id: 'h4', name: 'Grand Palace Hotel', category: '4-Star Hotel', pricePerNight: 4200, rating: 4.6, reviews: 1234, amenities: ['WiFi', 'AC', 'Pool', 'Spa', 'Restaurant', 'Bar', 'Gym'], location: 'Premium District', distanceFromCenter: '3.0 km', image: '🏛️', tag: 'Top Rated', budget: 'gold' },
  { id: 'h5', name: 'The Oberoi Luxury', category: '5-Star Hotel', pricePerNight: 8500, rating: 4.8, reviews: 2456, amenities: ['WiFi', 'AC', 'Pool', 'Spa', 'Multi-Cuisine', 'Bar', 'Gym', 'Valet', 'Concierge'], location: 'Lake View', distanceFromCenter: '4.5 km', image: '✨', tag: 'Luxury', budget: 'platinum' },
  { id: 'h6', name: 'Taj Premium Suites', category: '5-Star Hotel', pricePerNight: 12000, rating: 4.9, reviews: 3789, amenities: ['WiFi', 'AC', 'Infinity Pool', 'Spa', 'Fine Dining', 'Bar', 'Butler', 'Airport Transfer'], location: 'Hilltop', distanceFromCenter: '6.0 km', image: '👑', tag: 'Premium', budget: 'platinum' },
];

interface HotelSectionProps {
  days: number;
  budget: string;
  toCity: string;
  onSelect: (hotel: Hotel) => void;
  selectedId: string | null;
  hotels?: any[];
}

function inferBudgetTier(pricePerNight: number): 'bronze' | 'gold' | 'platinum' {
  if (pricePerNight <= 1800) return 'bronze';
  if (pricePerNight <= 5500) return 'gold';
  return 'platinum';
}

function normalizeHotel(hotel: any, index: number): Hotel {
  const pricePerNight = Number(hotel?.pricePerNight) || 2000;
  return {
    id: hotel?.id || `h-${index + 1}`,
    name: hotel?.name || 'Recommended Stay',
    category: hotel?.category || 'Hotel',
    pricePerNight,
    rating: Number(hotel?.rating) || 4.0,
    reviews: Number(hotel?.reviews) || 500,
    amenities: Array.isArray(hotel?.amenities) && hotel.amenities.length > 0 ? hotel.amenities : ['WiFi', 'AC'],
    location: hotel?.location || 'City Center',
    distanceFromCenter: hotel?.distanceFromCenter || '2.0 km',
    image: hotel?.image || '🏨',
    tag: hotel?.tag || '',
    budget: inferBudgetTier(pricePerNight),
  };
}

const HotelSection: React.FC<HotelSectionProps> = ({ days, budget, toCity, onSelect, selectedId, hotels }) => {
  const [budgetFilter, setBudgetFilter] = useState<string>(budget);
  const nights = Math.max(1, days - 1);

  const hotelOptions = hotels && hotels.length > 0
    ? hotels.map((hotel, index) => normalizeHotel(hotel, index))
    : mockHotels;

  const budgetFilters = [
    { id: 'all', label: 'All' },
    { id: 'bronze', label: '🥉 Bronze' },
    { id: 'gold', label: '🥇 Gold' },
    { id: 'platinum', label: '💎 Platinum' },
  ];

  const filtered = hotelOptions
    .filter(h => budgetFilter === 'all' || h.budget === budgetFilter)
    .sort((a, b) => a.pricePerNight - b.pricePerNight);

  return (
    <Card variant="glass">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <HotelIcon className="w-5 h-5 text-secondary" />
          Hotels in {toCity || 'Destination'}
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">{nights} night{nights > 1 ? 's' : ''} • Prices per night</p>
      </CardHeader>
      <CardContent>
        {/* Budget Filter */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {budgetFilters.map(f => (
            <button
              key={f.id}
              onClick={() => setBudgetFilter(f.id)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium transition-all",
                budgetFilter === f.id
                  ? "bg-secondary text-secondary-foreground shadow-md"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map(hotel => (
            <div
              key={hotel.id}
              onClick={() => onSelect(hotel)}
              className={cn(
                "p-4 rounded-xl border-2 transition-all cursor-pointer group",
                selectedId === hotel.id
                  ? "border-secondary bg-secondary/5 shadow-md"
                  : "border-border hover:border-secondary/40 hover:shadow-sm"
              )}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{hotel.image}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{hotel.name}</p>
                      {hotel.tag && (
                        <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-medium">
                          {hotel.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{hotel.category} • {hotel.location}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-3">
                {hotel.amenities.slice(0, 5).map(a => (
                  <span key={a} className="px-2 py-0.5 rounded-md bg-muted text-xs text-muted-foreground">
                    {a}
                  </span>
                ))}
                {hotel.amenities.length > 5 && (
                  <span className="px-2 py-0.5 rounded-md bg-muted text-xs text-muted-foreground">
                    +{hotel.amenities.length - 5} more
                  </span>
                )}
              </div>

              <div className="flex justify-between items-end">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span>⭐ {hotel.rating} ({hotel.reviews.toLocaleString()})</span>
                  <span>📍 {hotel.distanceFromCenter}</span>
                </div>
                <div className="text-right">
                  <p className="text-lg font-display font-bold text-secondary">₹{hotel.pricePerNight.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">per night</p>
                  <p className="text-xs font-medium text-foreground">Total: ₹{(hotel.pricePerNight * nights).toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default HotelSection;
