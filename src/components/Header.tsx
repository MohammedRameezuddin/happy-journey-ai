import React from 'react';
import { Button } from '@/components/ui/button';
import { SparklesIcon } from '@/components/icons/TravelIcons';

interface HeaderProps {
  onPlanTrip: () => void;
}

const Header: React.FC<HeaderProps> = ({ onPlanTrip }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-sunset flex items-center justify-center shadow-soft">
              <SparklesIcon className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-display font-bold">
              Happy<span className="text-gradient-sunset">Journey</span>
            </span>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#destinations" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Destinations
            </a>
            <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </a>
            <a href="#about" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              About
            </a>
          </nav>

          {/* CTA */}
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="hidden sm:flex">
              Sign In
            </Button>
            <Button variant="default" size="sm" onClick={onPlanTrip}>
              Plan Trip
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
