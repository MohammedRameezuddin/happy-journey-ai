import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaneIcon, TrainIcon, BusIcon, CarIcon } from '@/components/icons/TravelIcons';
import { cn } from '@/lib/utils';

const allTransportOptions = [
  // Flights
  { id: 'f1', mode: 'flight', icon: PlaneIcon, price: 4500, priceLabel: '₹4,500', duration: '2h 15m', durationMin: 135, provider: 'IndiGo', code: '6E-2045', departure: '06:30 AM', arrival: '08:45 AM', stops: 'Non-stop', class: 'Economy', rating: 4.2, tag: 'Cheapest' },
  { id: 'f2', mode: 'flight', icon: PlaneIcon, price: 5200, priceLabel: '₹5,200', duration: '2h 10m', durationMin: 130, provider: 'Air India', code: 'AI-505', departure: '09:00 AM', arrival: '11:10 AM', stops: 'Non-stop', class: 'Economy', rating: 3.9, tag: '' },
  { id: 'f3', mode: 'flight', icon: PlaneIcon, price: 6800, priceLabel: '₹6,800', duration: '2h 20m', durationMin: 140, provider: 'Vistara', code: 'UK-823', departure: '01:30 PM', arrival: '03:50 PM', stops: 'Non-stop', class: 'Economy', rating: 4.5, tag: 'Best Rated' },
  // Trains
  { id: 't1', mode: 'train', icon: TrainIcon, price: 750, priceLabel: '₹750', duration: '8h 30m', durationMin: 510, provider: 'Rajdhani Express', code: '12951', departure: '04:25 PM', arrival: '12:55 AM+1', stops: '3 stops', class: '3AC', rating: 4.3, tag: 'Best Value' },
  { id: 't2', mode: 'train', icon: TrainIcon, price: 1200, priceLabel: '₹1,200', duration: '7h 45m', durationMin: 465, provider: 'Shatabdi Express', code: '12009', departure: '06:00 AM', arrival: '01:45 PM', stops: '4 stops', class: 'CC', rating: 4.6, tag: 'Fastest Train' },
  { id: 't3', mode: 'train', icon: TrainIcon, price: 450, priceLabel: '₹450', duration: '12h', durationMin: 720, provider: 'Garib Rath', code: '12216', departure: '09:00 PM', arrival: '09:00 AM+1', stops: '6 stops', class: '3AC', rating: 3.8, tag: '' },
  // Buses
  { id: 'b1', mode: 'bus', icon: BusIcon, price: 800, priceLabel: '₹800', duration: '10h', durationMin: 600, provider: 'VRL Travels', code: 'Volvo AC', departure: '09:00 PM', arrival: '07:00 AM+1', stops: '2 stops', class: 'AC Sleeper', rating: 4.1, tag: '' },
  { id: 'b2', mode: 'bus', icon: BusIcon, price: 1100, priceLabel: '₹1,100', duration: '9h 30m', durationMin: 570, provider: 'Orange Travels', code: 'Mercedes', departure: '10:00 PM', arrival: '07:30 AM+1', stops: '1 stop', class: 'AC Sleeper', rating: 4.4, tag: 'Top Rated Bus' },
  { id: 'b3', mode: 'bus', icon: BusIcon, price: 550, priceLabel: '₹550', duration: '11h', durationMin: 660, provider: 'APSRTC', code: 'Super Luxury', departure: '08:00 PM', arrival: '07:00 AM+1', stops: '5 stops', class: 'Semi Sleeper', rating: 3.5, tag: '' },
  // Cabs
  { id: 'c1', mode: 'cab', icon: CarIcon, price: 6500, priceLabel: '₹6,500', duration: '7h', durationMin: 420, provider: 'Ola Outstation', code: 'Sedan', departure: 'Flexible', arrival: '~7h later', stops: 'Direct', class: 'AC Sedan', rating: 4.0, tag: '' },
  { id: 'c2', mode: 'cab', icon: CarIcon, price: 8500, priceLabel: '₹8,500', duration: '7h', durationMin: 420, provider: 'Uber Intercity', code: 'SUV', departure: 'Flexible', arrival: '~7h later', stops: 'Direct', class: 'AC SUV', rating: 4.2, tag: 'Comfortable' },
];

type SortKey = 'price' | 'duration' | 'rating';

const modeFilters = [
  { id: 'all', label: 'All', icon: null },
  { id: 'flight', label: 'Flights', icon: PlaneIcon },
  { id: 'train', label: 'Trains', icon: TrainIcon },
  { id: 'bus', label: 'Buses', icon: BusIcon },
  { id: 'cab', label: 'Cabs', icon: CarIcon },
];

interface TransportSectionProps {
  fromCity: string;
  toCity: string;
  onSelect: (option: any) => void;
  selectedId: string | null;
  options?: any[]; // Optional custom options from AI
}

const iconByMode = {
  flight: PlaneIcon,
  train: TrainIcon,
  bus: BusIcon,
  cab: CarIcon,
} as const;

function parseDurationToMinutes(duration: string): number {
  if (!duration) return 0;
  const normalized = duration.toLowerCase();
  const hourMatch = normalized.match(/(\d+)\s*h/);
  const minMatch = normalized.match(/(\d+)\s*m/);
  const hours = hourMatch ? Number(hourMatch[1]) : 0;
  const mins = minMatch ? Number(minMatch[1]) : 0;
  return (hours * 60) + mins;
}

function normalizeMode(mode?: string): 'flight' | 'train' | 'bus' | 'cab' {
  const value = (mode || '').toLowerCase();
  if (value === 'car') return 'cab';
  if (value === 'flight' || value === 'train' || value === 'bus' || value === 'cab') {
    return value;
  }
  return 'bus';
}

function normalizeTransportOption(option: any, index: number) {
  const mode = normalizeMode(option?.mode);
  const IconComponent = iconByMode[mode];
  const price = Number(option?.price) || 0;
  const duration = option?.duration || 'N/A';
  const durationMin = Number(option?.durationMin) || parseDurationToMinutes(duration);

  return {
    id: option?.id || `${mode}-${index}`,
    mode,
    icon: IconComponent,
    price,
    priceLabel: `₹${price.toLocaleString()}`,
    duration,
    durationMin,
    provider: option?.provider || 'Recommended Option',
    code: option?.code || option?.details || 'Standard',
    departure: option?.departure || 'Flexible',
    arrival: option?.arrival || 'TBD',
    stops: option?.stops || 'As per route',
    class: option?.class || option?.details || 'Standard',
    rating: Number(option?.rating) || 4.0,
    tag: option?.tag || '',
  };
}

const TransportSection: React.FC<TransportSectionProps> = ({ 
 fromCity, 
  toCity, 
  onSelect, 
  selectedId,
  options
}) => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortKey>('price');

  // Normalize AI options so rendering remains safe even when fields are missing.
  const sourceOptions = options && options.length > 0 ? options : allTransportOptions;
  const transportOptions = sourceOptions.map((option, index) => normalizeTransportOption(option, index));
  
  const filtered = transportOptions
    .filter(o => activeFilter === 'all' || o.mode === activeFilter)
    .sort((a, b) => {
      if (sortBy === 'price') return a.price - b.price;
      if (sortBy === 'duration') return a.durationMin - b.durationMin;
      return b.rating - a.rating;
    });

  return (
    <Card variant="glass">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <PlaneIcon className="w-5 h-5 text-primary" />
          {fromCity || 'Origin'} → {toCity || 'Destination'}
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">Compare all intercity travel options • Prices updated just now</p>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex gap-2 flex-wrap">
            {modeFilters.map(f => (
              <button
                key={f.id}
                onClick={() => setActiveFilter(f.id)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-1.5",
                  activeFilter === f.id
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {f.icon && <f.icon className="w-3.5 h-3.5" />}
                {f.label}
                <span className="text-xs opacity-75">
                  ({transportOptions.filter(o => f.id === 'all' || o.mode === f.id).length})
                </span>
              </button>
            ))}
          </div>
          <div className="flex gap-1 bg-muted rounded-lg p-1">
            {(['price', 'duration', 'rating'] as SortKey[]).map(key => (
              <button
                key={key}
                onClick={() => setSortBy(key)}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium transition-all capitalize",
                  sortBy === key ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {key === 'price' ? '💰 Price' : key === 'duration' ? '⏱️ Time' : '⭐ Rating'}
              </button>
            ))}
          </div>
        </div>

        {/* Options */}
        <div className="space-y-3">
          {filtered.map((option) => (
            <div
              key={option.id}
              onClick={() => onSelect(option)}
              className={cn(
                "p-4 rounded-xl border-2 transition-all cursor-pointer group",
                selectedId === option.id
                  ? "border-primary bg-primary/5 shadow-md"
                  : "border-border hover:border-primary/40 hover:shadow-sm"
              )}
            >
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                    selectedId === option.id ? "bg-primary/10" : "bg-muted group-hover:bg-primary/5"
                  )}>
                    <option.icon className="w-6 h-6 text-foreground" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{option.provider}</p>
                      {option.tag && (
                        <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-medium">
                          {option.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{option.code} • {option.class}</p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-8">
                  <div className="text-center">
                    <p className="font-semibold">{option.departure}</p>
                    <p className="text-xs text-muted-foreground">Depart</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <p className="text-xs text-muted-foreground">{option.duration}</p>
                    <div className="w-20 h-px bg-border relative my-1">
                      <div className="absolute -top-1 left-0 w-2 h-2 rounded-full bg-primary" />
                      <div className="absolute -top-1 right-0 w-2 h-2 rounded-full bg-accent" />
                    </div>
                    <p className="text-xs text-muted-foreground">{option.stops}</p>
                  </div>
                  <div className="text-center">
                    <p className="font-semibold">{option.arrival}</p>
                    <p className="text-xs text-muted-foreground">Arrive</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <span>⭐</span>
                    <span>{option.rating}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-display font-bold text-primary">{option.priceLabel}</p>
                    <p className="text-xs text-muted-foreground">per person</p>
                  </div>
                </div>
              </div>

              {/* Mobile details */}
              <div className="flex sm:hidden items-center justify-between mt-3 pt-3 border-t border-border/50 text-sm">
                <span>{option.departure} → {option.arrival}</span>
                <span className="text-muted-foreground">{option.duration} • {option.stops}</span>
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-muted-foreground mt-4 text-center">
          💡 Prices are indicative estimates. Book early for best fares. Last updated: just now
        </p>
      </CardContent>
    </Card>
  );
};

export default TransportSection;
export { allTransportOptions };
