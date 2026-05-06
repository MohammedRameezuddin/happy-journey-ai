import React, { useState, useRef } from 'react';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import TripPlannerForm, { TripFormData } from '@/components/TripPlannerForm';
import FeatureShowcase from '@/components/FeatureShowcase';
import PopularDestinations from '@/components/PopularDestinations';
import TripResultsAI from '@/components/TripResultsAI';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';

const Index = () => {
  const [showResults, setShowResults] = useState(false);
  const [tripData, setTripData] = useState<TripFormData | null>(null);
  const plannerRef = useRef<HTMLDivElement>(null);

  const scrollToPlanner = () => {
    plannerRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleTripSubmit = (data: TripFormData) => {
    setTripData(data);
    setShowResults(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setShowResults(false);
    setTripData(null);
  };

  if (showResults && tripData) {
   return <TripResultsAI tripData={tripData} onBack={handleBack} />;
  }

  return (
    <div className="min-h-screen">
      <Header onPlanTrip={scrollToPlanner} />
      
      <main>
        <HeroSection onGetStarted={scrollToPlanner} />
        
        {/* Trip Planner Section */}
        <section ref={plannerRef} id="planner" className="py-24 scroll-mt-20">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-primary font-medium text-sm uppercase tracking-wider">Plan Your Trip</span>
              <h2 className="text-4xl md:text-5xl font-display font-bold mt-4 mb-6">
                Where Would You Like to{' '}
                <span className="text-gradient-sunset">Go?</span>
              </h2>
              <p className="text-muted-foreground text-lg">
                Enter your travel details and let our AI create the perfect itinerary with real-time prices.
              </p>
            </div>
            
            <TripPlannerForm onSubmit={handleTripSubmit} />
          </div>
        </section>

        <FeatureShowcase />
      
      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-primary font-medium text-sm uppercase tracking-wider">Simple Pricing</span>
            <h2 className="text-4xl md:text-5xl font-display font-bold mt-4 mb-6">
              Choose Your{' '}
              <span className="text-gradient-sunset">Adventure</span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Start free, upgrade for more features. No hidden charges.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Free Plan */}
            <div className="bg-card rounded-2xl border border-border p-8 shadow-soft hover:shadow-lg transition-all duration-300">
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">Free Explorer</h3>
                <p className="text-muted-foreground">Perfect for trying out</p>
              </div>
              <div className="mb-6">
                <span className="text-5xl font-bold">₹0</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                  <span className="text-sm">3 AI itineraries per month</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                  <span className="text-sm">Basic budget planning</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                  <span className="text-sm">Weather information</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                  <span className="text-sm">Save up to 5 trips</span>
                </li>
              </ul>
              <Button variant="outline" className="w-full" size="lg">
                Get Started Free
              </Button>
            </div>

            {/* Pro Plan */}
            <div className="bg-card rounded-2xl border-2 border-primary p-8 shadow-lg relative transform scale-105">
              <div className="absolute top-4 left-1/2 -translate-x-1/2">
                <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </span>
              </div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">Pro Traveler</h3>
                <p className="text-muted-foreground">For frequent travelers</p>
              </div>
              <div className="mb-6">
                <span className="text-5xl font-bold">₹299</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                  <span className="text-sm">Unlimited AI itineraries</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                  <span className="text-sm">Advanced budget optimization</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                  <span className="text-sm">Real-time flight prices</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                  <span className="text-sm">Safety monitoring & alerts</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                  <span className="text-sm">Unlimited trip saves</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                  <span className="text-sm">Priority support</span>
                </li>
              </ul>
              <Button variant="default" className="w-full" size="lg">
                Start Pro Trial
              </Button>
            </div>

            {/* Premium Plan */}
            <div className="bg-card rounded-2xl border border-border p-8 shadow-soft hover:shadow-lg transition-all duration-300">
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">Premium</h3>
                <p className="text-muted-foreground">Ultimate experience</p>
              </div>
              <div className="mb-6">
                <span className="text-5xl font-bold">₹799</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                  <span className="text-sm">Everything in Pro</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                  <span className="text-sm">Hotel booking integration</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                  <span className="text-sm">Restaurant recommendations</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                  <span className="text-sm">Attraction bookings</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                  <span className="text-sm">24/7 travel support</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                  <span className="text-sm">Exclusive deals & discounts</span>
                </li>
              </ul>
              <Button variant="outline" className="w-full" size="lg">
                Go Premium
              </Button>
            </div>
          </div>
        </div>
      </section>

      <PopularDestinations />
    </main>

    <Footer />
  </div>
);
};

export default Index;
