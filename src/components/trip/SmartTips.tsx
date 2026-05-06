import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SmartTipsProps {
  tripType: string;
  budget: string;
  toCity: string;
}

const SmartTips: React.FC<SmartTipsProps> = ({ tripType, budget, toCity }) => {
  const tips: Record<string, string[]> = {
    family: [
      '👨‍👩‍👧 Book family rooms for better value',
      '🧸 Check child-friendly attractions',
      '🚗 Pre-book cabs for safety with kids',
      '🍽️ Choose restaurants with kids menu',
    ],
    solo: [
      '🎒 Stay in hostels to meet travelers',
      '🗺️ Join walking tours for local insights',
      '📱 Download offline maps before travel',
      '🔒 Share live location with family',
    ],
    friends: [
      '🏠 Split a villa/apartment for savings',
      '🎉 Check for local events & nightlife',
      '🚐 Rent a car for group flexibility',
      '📸 Book a group photoshoot',
    ],
    couple: [
      '💑 Book rooms with scenic views',
      '🌅 Plan a sunset dinner experience',
      '🛍️ Explore local artisan markets together',
      '🏖️ Reserve a couples spa session',
    ],
  };

  const budgetTips: Record<string, string[]> = {
    bronze: ['💰 Use public transport to save', '🍛 Eat at local dhabas for authentic food'],
    gold: ['⚖️ Mix budget & premium experiences', '🏨 Book 3-star hotels with breakfast'],
    platinum: ['✨ Pre-book VIP experiences', '🚁 Consider helicopter tours if available'],
  };

  const allTips = [...(tips[tripType] || tips.family), ...(budgetTips[budget] || budgetTips.gold)];

  return (
    <Card variant="glass">
      <CardHeader>
        <CardTitle className="text-lg">💡 Smart Tips for {toCity}</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground space-y-2.5">
        {allTips.map((tip, i) => (
          <p key={i}>{tip}</p>
        ))}
      </CardContent>
    </Card>
  );
};

export default SmartTips;
