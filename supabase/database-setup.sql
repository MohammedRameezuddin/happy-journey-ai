-- =====================================================
-- HAPPY JOURNEY AI - DATABASE SETUP
-- Run this in your Supabase SQL Editor
-- =====================================================

-- 1. Create trips table
CREATE TABLE IF NOT EXISTS trips (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  from_city TEXT NOT NULL,
  to_city TEXT NOT NULL,
  days INTEGER NOT NULL CHECK (days > 0 AND days <= 30),
  travel_mode TEXT NOT NULL,
  trip_type TEXT NOT NULL,
  budget TEXT NOT NULL,
  transport_data JSONB,
  hotel_data JSONB,
  itinerary_data JSONB,
  total_budget NUMERIC(10, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_trips_user_id ON trips(user_id);
CREATE INDEX IF NOT EXISTS idx_trips_created_at ON trips(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_trips_from_to ON trips(from_city, to_city);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;

-- 4. Create policies for trips table

-- Allow users to view their own trips
CREATE POLICY "Users can view their own trips"
ON trips FOR SELECT
USING (auth.uid() = user_id OR user_id IS NULL);

-- Allow users to insert their own trips
CREATE POLICY "Users can insert their own trips"
ON trips FOR INSERT
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Allow users to update their own trips
CREATE POLICY "Users can update their own trips"
ON trips FOR UPDATE
USING (auth.uid() = user_id);

-- Allow users to delete their own trips
CREATE POLICY "Users can delete their own trips"
ON trips FOR DELETE
USING (auth.uid() = user_id);

-- 5. Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 6. Create trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_trips_updated_at ON trips;
CREATE TRIGGER update_trips_updated_at
BEFORE UPDATE ON trips
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 7. Create a sample public trips table for demo (optional)
-- This allows viewing sample trips without authentication
CREATE TABLE IF NOT EXISTS public_trips (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  from_city TEXT NOT NULL,
  to_city TEXT NOT NULL,
  days INTEGER NOT NULL,
  travel_mode TEXT NOT NULL,
  trip_type TEXT NOT NULL,
  budget TEXT NOT NULL,
  transport_data JSONB,
  hotel_data JSONB,
  itinerary_data JSONB,
  total_budget NUMERIC(10, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on public_trips
ALTER TABLE public_trips ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read public trips
CREATE POLICY "Anyone can view public trips"
ON public_trips FOR SELECT
USING (true);

-- Only admins can insert/update/delete public trips
CREATE POLICY "Only authenticated users can manage public trips"
ON public_trips FOR ALL
USING (auth.role() = 'authenticated');

-- =====================================================
-- VERIFICATION QUERIES
-- Run these to check if everything is set up correctly
-- =====================================================

-- Check if tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('trips', 'public_trips');

-- Check if policies are created
SELECT policyname, tablename 
FROM pg_policies 
WHERE tablename IN ('trips', 'public_trips');

-- Check if trigger exists
SELECT trigger_name, event_object_table 
FROM information_schema.triggers 
WHERE trigger_name = 'update_trips_updated_at';
