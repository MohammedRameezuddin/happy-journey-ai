import React from 'react';
import { Button } from '@/components/ui/button';
import { SparklesIcon } from '@/components/icons/TravelIcons';
import heroImage from '@/assets/hero-travel.jpg';

interface HeroSectionProps {
  onGetStarted: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onGetStarted }) => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0">
        <img 
          src={heroImage} 
          alt="Travel India - Taj Mahal at sunset"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/30 to-background/90" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center pt-20">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Badge */}
          <div className="animate-fade-in">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card/80 backdrop-blur-md border border-primary/30 text-sm font-medium shadow-soft">
              <SparklesIcon className="w-4 h-4 text-primary" />
              AI-Powered Travel Planning
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="text-5xl md:text-7xl font-display font-bold leading-tight animate-slide-up drop-shadow-lg">
            Your Journey,{' '}
            <span className="text-gradient-sunset">Perfectly Planned</span>
          </h1>

          {/* Subheadline */}
          <p className="text-xl md:text-2xl text-foreground/80 max-w-2xl mx-auto leading-relaxed animate-slide-up animation-delay-100 font-body drop-shadow-sm">
            Discover the magic of India with real-time prices, personalized itineraries, 
            and seamless travel planning for every budget.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up animation-delay-200">
            <Button variant="hero" size="xl" onClick={onGetStarted}>
              <SparklesIcon className="w-5 h-5" />
              Start Planning Free
            </Button>
            <Button variant="glass" size="lg" className="backdrop-blur-md bg-card/60">
              Watch Demo
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 md:gap-8 pt-12 animate-fade-in animation-delay-300">
            <div className="text-center bg-card/70 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-border/50 shadow-soft">
              <p className="text-2xl md:text-4xl font-display font-bold text-gradient-sunset">500+</p>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">Destinations</p>
            </div>
            <div className="text-center bg-card/70 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-border/50 shadow-soft">
              <p className="text-2xl md:text-4xl font-display font-bold text-gradient-sunset">Live</p>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">Real-Time Prices</p>
            </div>
            <div className="text-center bg-card/70 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-border/50 shadow-soft">
              <p className="text-2xl md:text-4xl font-display font-bold text-gradient-sunset">AI</p>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">Smart Itineraries</p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 rounded-full border-2 border-foreground/30 flex items-start justify-center p-2 bg-card/50 backdrop-blur-sm">
          <div className="w-1 h-3 bg-primary rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;