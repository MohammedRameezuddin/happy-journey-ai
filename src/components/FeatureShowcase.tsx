import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  PlaneIcon, 
  TrainIcon, 
  HotelIcon, 
  MapPinIcon, 
  CalendarIcon, 
  WalletIcon,
  SparklesIcon
} from '@/components/icons/TravelIcons';

const features = [
  {
    icon: PlaneIcon,
    title: 'Multi-Modal Transport',
    description: 'Compare flights, trains, buses & cabs with real-time pricing from IRCTC, RedBus, and more.',
    color: 'text-secondary',
    bgColor: 'bg-secondary/10',
  },
  {
    icon: MapPinIcon,
    title: 'Smart Last-Mile',
    description: 'Get arrival-to-attraction transport options including metro, auto, and bike taxi prices.',
    color: 'text-accent',
    bgColor: 'bg-accent/10',
  },
  {
    icon: HotelIcon,
    title: 'Hotel Intelligence',
    description: 'Curated stays from OYO, Booking.com, and Airbnb matched to your budget level.',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
  {
    icon: CalendarIcon,
    title: 'AI Itinerary',
    description: 'Day-wise plans considering opening hours, travel time, and attraction popularity.',
    color: 'text-secondary',
    bgColor: 'bg-secondary/10',
  },
  {
    icon: WalletIcon,
    title: 'Total Cost Engine',
    description: 'Complete trip cost breakdown including transport, stays, food, and tickets.',
    color: 'text-accent',
    bgColor: 'bg-accent/10',
  },
  {
    icon: SparklesIcon,
    title: 'Smart Recommendations',
    description: 'Get the best options for your trip type - family, solo, friends, or couple.',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
];

const FeatureShowcase: React.FC = () => {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-primary font-medium text-sm uppercase tracking-wider">Features</span>
          <h2 className="text-4xl md:text-5xl font-display font-bold mt-4 mb-6">
            Everything You Need for the{' '}
            <span className="text-gradient-sunset">Perfect Trip</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            From planning to booking, we've got every aspect of your journey covered with real-time data and AI-powered intelligence.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card 
              key={feature.title} 
              variant="glass"
              className="group hover:scale-[1.02] transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="p-6">
                <div className={`w-14 h-14 rounded-2xl ${feature.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className={`w-7 h-7 ${feature.color}`} />
                </div>
                <h3 className="text-xl font-display font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureShowcase;
