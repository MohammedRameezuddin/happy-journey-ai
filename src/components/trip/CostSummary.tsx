import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { WalletIcon } from '@/components/icons/TravelIcons';

interface CostSummaryProps {
  days: number;
  budget: string;
  tripType: string;
  selectedTransportPrice: number;
  selectedHotelPrice: number;
}

const budgetMultipliers: Record<string, { food: number; local: number; label: string }> = {
  bronze: { food: 500, local: 300, label: 'Budget' },
  gold: { food: 800, local: 500, label: 'Comfortable' },
  platinum: { food: 1500, local: 800, label: 'Premium' },
};

const CostSummary: React.FC<CostSummaryProps> = ({ days, budget, tripType, selectedTransportPrice, selectedHotelPrice }) => {
  const nights = Math.max(1, days - 1);
  const mult = budgetMultipliers[budget] || budgetMultipliers.gold;

  const costs = {
    transport: selectedTransportPrice,
    hotel: selectedHotelPrice * nights,
    localTravel: mult.local * days,
    food: mult.food * days,
    tickets: 1950, // sum of typical attractions
  };

  const total = Object.values(costs).reduce((a, b) => a + b, 0);

  const costLines = [
    { label: 'Intercity Travel', value: costs.transport, icon: '✈️' },
    { label: `Hotel (${nights} night${nights > 1 ? 's' : ''})`, value: costs.hotel, icon: '🏨' },
    { label: `Local Transport (${days} days)`, value: costs.localTravel, icon: '🚗' },
    { label: `Food & Dining (${days} days)`, value: costs.food, icon: '🍽️' },
    { label: 'Attraction Tickets', value: costs.tickets, icon: '🎫' },
  ];

  return (
    <Card variant="gradient" className="sticky top-24">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary-foreground text-lg">
          <WalletIcon className="w-5 h-5" />
          Trip Cost Summary
        </CardTitle>
        <p className="text-sm text-primary-foreground/70 mt-1">
          {mult.label} budget • {tripType} trip
        </p>
      </CardHeader>
      <CardContent className="text-primary-foreground">
        <div className="space-y-3">
          {costLines.map(line => (
            <div key={line.label} className="flex justify-between items-center">
              <span className="opacity-85 text-sm flex items-center gap-2">
                <span>{line.icon}</span>
                {line.label}
              </span>
              <span className="font-semibold">₹{line.value.toLocaleString()}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-primary-foreground/20 pt-4 mt-4">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold">Total Estimate</span>
            <span className="text-3xl font-display font-bold">
              ₹{total.toLocaleString()}
            </span>
          </div>
          <p className="text-xs opacity-60 mt-2">
            *Per person estimate based on {mult.label.toLowerCase()} budget
          </p>
        </div>

        {/* Budget comparison */}
        <div className="mt-4 p-3 rounded-xl bg-primary-foreground/10">
          <p className="text-xs font-medium mb-2 opacity-80">Compare budgets:</p>
          <div className="space-y-1.5">
            {Object.entries(budgetMultipliers).map(([key, m]) => {
              const est = selectedTransportPrice + (selectedHotelPrice * nights) + (m.local * days) + (m.food * days) + 1950;
              return (
                <div key={key} className="flex justify-between text-xs">
                  <span className={key === budget ? 'font-bold' : 'opacity-70'}>
                    {key === 'bronze' ? '🥉' : key === 'gold' ? '🥇' : '💎'} {m.label}
                  </span>
                  <span className={key === budget ? 'font-bold' : 'opacity-70'}>
                    ₹{est.toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <Button variant="glass" size="lg" className="w-full mt-6 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
          📥 Download Trip Plan
        </Button>
        <Button variant="glass" size="lg" className="w-full mt-2 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
          📤 Share with Friends
        </Button>
      </CardContent>
    </Card>
  );
};

export default CostSummary;
