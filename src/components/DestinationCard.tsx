import React from 'react';
import { Card } from '@/components/ui/card';
import { MapPinIcon } from '@/components/icons/TravelIcons';

interface DestinationCardProps {
  name: string;
  state: string;
  image: string;
  rating: number;
  attractions: number;
}

const DestinationCard: React.FC<DestinationCardProps> = ({
  name,
  state,
  image,
  rating,
  attractions,
}) => {
  return (
    <Card className="group overflow-hidden cursor-pointer hover:shadow-elevated transition-all duration-300">
      <div className="relative h-48 overflow-hidden">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-transparent to-transparent" />
        
        {/* Rating Badge */}
        <div className="absolute top-3 right-3 px-2 py-1 rounded-lg glass text-sm font-medium">
          ⭐ {rating}
        </div>

        {/* Info */}
        <div className="absolute bottom-0 left-0 right-0 p-4 text-card">
          <h3 className="text-xl font-display font-bold">{name}</h3>
          <div className="flex items-center gap-2 mt-1 text-sm opacity-90">
            <MapPinIcon className="w-4 h-4" />
            <span>{state}</span>
            <span className="mx-2">•</span>
            <span>{attractions}+ attractions</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default DestinationCard;
