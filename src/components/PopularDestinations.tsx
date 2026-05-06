import React from 'react';
import DestinationCard from './DestinationCard';

const destinations = [
  {
    name: 'Jaipur',
    state: 'Rajasthan',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=600&q=80',
    rating: 4.8,
    attractions: 45,
  },
  {
    name: 'Varanasi',
    state: 'Uttar Pradesh',
    image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=600&q=80',
    rating: 4.7,
    attractions: 38,
  },
  {
    name: 'Goa',
    state: 'Goa',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&q=80',
    rating: 4.9,
    attractions: 52,
  },
  {
    name: 'Kerala',
    state: 'Kerala',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&q=80',
    rating: 4.8,
    attractions: 67,
  },
  {
    name: 'Udaipur',
    state: 'Rajasthan',
    image: 'https://images.unsplash.com/photo-1524230572899-a752b3835840?w=600&q=80',
    rating: 4.9,
    attractions: 35,
  },
  {
    name: 'Manali',
    state: 'Himachal Pradesh',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600&q=80',
    rating: 4.7,
    attractions: 28,
  },
];

const PopularDestinations: React.FC = () => {
  return (
    <section id="destinations" className="py-24">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-primary font-medium text-sm uppercase tracking-wider">Destinations</span>
          <h2 className="text-4xl md:text-5xl font-display font-bold mt-4 mb-6">
            Explore{' '}
            <span className="text-gradient-sunset">Incredible India</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            From royal palaces to serene backwaters, discover the diverse beauty of India with our curated destinations.
          </p>
        </div>

        {/* Destination Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((destination, index) => (
            <div
              key={destination.name}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <DestinationCard {...destination} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PopularDestinations;
