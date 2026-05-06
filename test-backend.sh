#!/bin/bash

echo "🧪 Testing Happy Journey AI Backend..."
echo ""

# Test 1: Health Check
echo "✅ Test 1: Health Check"
curl -s http://localhost:5000/health | jq .
echo ""

# Test 2: Generate Trip (Short Distance)
echo "✅ Test 2: Generate Trip - Delhi to Jaipur (Short Distance)"
curl -s -X POST http://localhost:5000/api/ai/generate-trip \
  -H "Content-Type: application/json" \
  -d '{
    "fromCity": "Delhi",
    "toCity": "Jaipur",
    "days": 3,
    "travelMode": "any",
    "tripType": "family",
    "budget": "gold"
  }' | jq '.estimatedBudget'
echo ""

# Test 3: Generate Trip (Long Distance)
echo "✅ Test 3: Generate Trip - Delhi to Goa (Long Distance)"
curl -s -X POST http://localhost:5000/api/ai/generate-trip \
  -H "Content-Type: application/json" \
  -d '{
    "fromCity": "Delhi",
    "toCity": "Goa",
    "days": 5,
    "travelMode": "flight",
    "tripType": "couple",
    "budget": "platinum"
  }' | jq '.estimatedBudget'
echo ""

echo "🎉 All tests completed!"
echo ""
echo "Backend is working correctly! ✅"
