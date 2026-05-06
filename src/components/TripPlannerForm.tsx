import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { 
  PlaneIcon, 
  TrainIcon, 
  BusIcon, 
  CarIcon, 
  MapPinIcon, 
  CalendarIcon,
  UsersIcon,
  WalletIcon
} from '@/components/icons/TravelIcons';
import { cn } from '@/lib/utils';

const travelModes = [
  { id: 'flight', name: 'Flight', icon: PlaneIcon },
  { id: 'train', name: 'Train', icon: TrainIcon },
  { id: 'bus', name: 'Bus', icon: BusIcon },
  { id: 'car', name: 'Car', icon: CarIcon },
];

const tripTypes = [
  { id: 'family', name: 'Family', emoji: '👨‍👩‍👧‍👦' },
  { id: 'solo', name: 'Solo', emoji: '🎒' },
  { id: 'friends', name: 'Friends', emoji: '👥' },
  { id: 'couple', name: 'Couple', emoji: '💑' },
];

const budgetLevels = [
  { id: 'bronze', name: 'Bronze', description: 'Budget-friendly', color: 'from-amber-600 to-amber-700' },
  { id: 'gold', name: 'Gold', description: 'Comfortable', color: 'from-yellow-400 to-yellow-500' },
  { id: 'platinum', name: 'Platinum', description: 'Premium', color: 'from-slate-300 to-slate-400' },
];

interface TripPlannerFormProps {
  onSubmit: (data: TripFormData) => void;
}

export interface TripFormData {
  fromCity: string;
  toCity: string;
  days: number;
  travelMode: string;
  tripType: string;
  budget: string;
}

const TripPlannerForm: React.FC<TripPlannerFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState<TripFormData>({
    fromCity: '',
    toCity: '',
    days: 3,
   travelMode: 'any',
   tripType: 'family',
    budget: 'gold',
  });
 const [errors, setErrors] = useState<{fromCity?: string; toCity?: string}>({});
  const [suggestions, setSuggestions] = useState<Array<{name: string; location: string}>>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeInput, setActiveInput] = useState<'from' | 'to' | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const cityList = [
    { name: 'Ahmedabad', location: 'Gujarat, India' },
    { name: 'Surat', location: 'Gujarat, India' },
    { name: 'Vadodara', location: 'Gujarat, India' },
    { name: 'Rajkot', location: 'Gujarat, India' },
    { name: 'Mumbai', location: 'Maharashtra, India' },
    { name: 'Pune', location: 'Maharashtra, India' },
    { name: 'Delhi', location: 'Delhi, India' },
    { name: 'Bengaluru', location: 'Karnataka, India' },
    { name: 'Hyderabad', location: 'Telangana, India' },
  ];

 const validateForm = (): boolean => {
  const newErrors: {fromCity?: string; toCity?: string} = {};
    
   if (!formData.fromCity.trim()) {
      newErrors.fromCity = 'Departure city is required';
    }
    
   if (!formData.toCity.trim()) {
      newErrors.toCity = 'Destination city is required';
    }
    
   if (formData.fromCity.trim() && formData.toCity.trim() && 
         formData.fromCity.toLowerCase() === formData.toCity.toLowerCase()) {
      newErrors.toCity = 'Destination must be different from departure';
    }
    
    setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
  };

 const handleSubmit = (e: React.FormEvent) => {
   e.preventDefault();
  if (validateForm()) {
     onSubmit(formData);
   }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
        setActiveInput(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filterCities = (value: string) => {
    if (!value.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    const q = value.toLowerCase();
    const matches = cityList.filter(c => (`${c.name} ${c.location}`).toLowerCase().includes(q)).slice(0, 6);
    setSuggestions(matches);
    setShowSuggestions(matches.length > 0);
  };

  const selectSuggestion = (item: {name: string; location: string}) => {
    if (activeInput === 'from') setFormData({ ...formData, fromCity: item.name });
    if (activeInput === 'to') setFormData({ ...formData, toCity: item.name });
    setShowSuggestions(false);
    setActiveInput(null);
  };

  return (
    <Card variant="glass" className="p-8 max-w-4xl mx-auto animate-scale-in">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Destination Inputs */}
        <div className="grid md:grid-cols-2 gap-6" ref={wrapperRef}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <MapPinIcon className="w-4 h-4 text-primary" />
              From City
            </label>
            <div className="relative">
              <Input
                placeholder="Enter departure city..."
                value={formData.fromCity}
                onChange={(e) => { setFormData({ ...formData, fromCity: e.target.value }); setActiveInput('from'); filterCities(e.target.value); }}
                onFocus={() => { setActiveInput('from'); filterCities(formData.fromCity); }}
                className="text-lg"
              />
              {showSuggestions && activeInput === 'from' && (
                <div className="absolute left-0 right-0 mt-2 z-50 bg-background border rounded-lg shadow-md overflow-hidden">
                  {suggestions.map((s) => (
                    <button
                      key={`${s.name}-${s.location}`}
                      type="button"
                      onClick={() => selectSuggestion(s)}
                      className="w-full text-left px-4 py-2 hover:bg-muted/30"
                    >
                      {s.name} — {s.location}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {errors.fromCity && <p className="text-red-500 text-sm">{errors.fromCity}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <MapPinIcon className="w-4 h-4 text-accent" />
              To City
            </label>
            <div className="relative">
              <Input
                placeholder="Enter destination city..."
                value={formData.toCity}
                onChange={(e) => { setFormData({ ...formData, toCity: e.target.value }); setActiveInput('to'); filterCities(e.target.value); }}
                onFocus={() => { setActiveInput('to'); filterCities(formData.toCity); }}
                className="text-lg"
              />
              {showSuggestions && activeInput === 'to' && (
                <div className="absolute left-0 right-0 mt-2 z-50 bg-background border rounded-lg shadow-md overflow-hidden">
                  {suggestions.map((s) => (
                    <button
                      key={`${s.name}-${s.location}`}
                      type="button"
                      onClick={() => selectSuggestion(s)}
                      className="w-full text-left px-4 py-2 hover:bg-muted/30"
                    >
                      {s.name} — {s.location}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {errors.toCity && <p className="text-red-500 text-sm">{errors.toCity}</p>}
          </div>
        </div>

        {/* Days */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-secondary" />
            Number of Days
          </label>
          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setFormData({ ...formData, days: Math.max(1, formData.days - 1) })}
            >
              -
            </Button>
            <span className="text-3xl font-display font-bold w-16 text-center">{formData.days}</span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setFormData({ ...formData, days: Math.min(14, formData.days + 1) })}
            >
              +
            </Button>
            <span className="text-muted-foreground">days</span>
          </div>
        </div>

        {/* Travel Mode */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-muted-foreground">Preferred Travel Mode</label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, travelMode: 'any' })}
              className={cn(
                "p-4 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-2",
                formData.travelMode === 'any'
                  ? "border-primary bg-primary/10 shadow-soft"
                  : "border-border hover:border-primary/50"
              )}
            >
              <span className="text-2xl">✨</span>
              <span className="text-sm font-medium">Any</span>
            </button>
            {travelModes.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setFormData({ ...formData, travelMode: mode.id })}
                className={cn(
                  "p-4 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-2",
                  formData.travelMode === mode.id
                    ? "border-primary bg-primary/10 shadow-soft"
                    : "border-border hover:border-primary/50"
                )}
              >
                <mode.icon className="w-6 h-6 text-foreground" />
                <span className="text-sm font-medium">{mode.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Trip Type */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <UsersIcon className="w-4 h-4" />
            Trip Type
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {tripTypes.map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => setFormData({ ...formData, tripType: type.id })}
                className={cn(
                  "p-4 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-2",
                  formData.tripType === type.id
                    ? "border-primary bg-primary/10 shadow-soft"
                    : "border-border hover:border-primary/50"
                )}
              >
                <span className="text-2xl">{type.emoji}</span>
                <span className="text-sm font-medium">{type.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Budget Level */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <WalletIcon className="w-4 h-4" />
            Budget Level
          </label>
          <div className="grid grid-cols-3 gap-4">
            {budgetLevels.map((level) => (
              <button
                key={level.id}
                type="button"
                onClick={() => setFormData({ ...formData, budget: level.id })}
                className={cn(
                  "p-5 rounded-xl border-2 transition-all duration-300 relative overflow-hidden group",
                  formData.budget === level.id
                    ? "border-primary shadow-glow"
                    : "border-border hover:border-primary/50"
                )}
              >
                <div className={cn(
                  "absolute inset-0 opacity-20 bg-gradient-to-br transition-opacity",
                  level.color,
                  formData.budget === level.id ? "opacity-30" : "group-hover:opacity-25"
                )} />
                <div className="relative z-10">
                  <span className="text-lg font-display font-bold">{level.name}</span>
                  <p className="text-xs text-muted-foreground mt-1">{level.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <Button type="submit" variant="hero" size="xl" className="w-full">
          <SparklesIcon className="w-5 h-5" />
          Plan My Journey
        </Button>
      </form>
    </Card>
  );
};

const SparklesIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 3L13.4 8.4L19 9L14.6 12.6L16 18L12 14.8L8 18L9.4 12.6L5 9L10.6 8.4L12 3Z" fill="currentColor"/>
  </svg>
);

export default TripPlannerForm;
