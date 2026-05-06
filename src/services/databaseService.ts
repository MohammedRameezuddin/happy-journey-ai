import { supabase } from "@/integrations/supabase/client";

export interface SavedTrip {
  id?: string;
  user_id?: string | null;
  from_city: string;
  to_city: string;
  days: number;
  travel_mode: string;
  trip_type: string;
  budget: string;
  transport_data?: any;
  hotel_data?: any;
  itinerary_data?: any;
  total_budget?: number | null;
  created_at?: string;
  updated_at?: string;
}

/**
 * Save a trip to the database
 */
export async function saveTrip(trip: SavedTrip): Promise<{ success: boolean; tripId?: string; error?: string }> {
  try {
    // Check if we have auth user
   const { data: { user } } = await supabase.auth.getUser();
    
   const tripData = {
      ...trip,
     user_id: user?.id || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

   const { data, error } = await supabase
      .from('trips')
      .insert(tripData as any)
      .select('id')
      .single();

    if (error) {
     console.error('Error saving trip:', error);
      return { success: false, error: error.message };
    }

    return { success: true, tripId: data?.id };
  } catch (error) {
   console.error('Unexpected error saving trip:', error);
    return { success: false, error: 'Failed to save trip' };
  }
}

/**
 * Get saved trips for the current user
 */
export async function getSavedTrips(): Promise<SavedTrip[]> {
  try {
   const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      // Return empty array if not authenticated
      return [];
    }

   const { data, error } = await supabase
      .from('trips')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
     console.error('Error fetching trips:', error);
      return [];
    }

    return data || [];
  } catch (error) {
   console.error('Error fetching trips:', error);
    return [];
  }
}

/**
 * Delete a saved trip
 */
export async function deleteTrip(tripId: string): Promise<boolean> {
  try {
   const { error } = await supabase
      .from('trips')
      .delete()
      .eq('id', tripId);

    if (error) {
     console.error('Error deleting trip:', error);
      return false;
    }

    return true;
  } catch (error) {
   console.error('Error deleting trip:', error);
    return false;
  }
}

/**
 * Update an existing trip
 */
export async function updateTrip(tripId: string, updates: Partial<SavedTrip>): Promise<boolean> {
  try {
   const { error } = await supabase
      .from('trips')
      .update(updates as any)
      .eq('id', tripId);

    if (error) {
     console.error('Error updating trip:', error);
      return false;
    }

    return true;
  } catch (error) {
   console.error('Error updating trip:', error);
    return false;
  }
}

/**
 * Initialize the database schema (run once)
 * This creates the necessary tables if they don't exist
 */
export async function initializeDatabase(): Promise<void> {
  console.log('Database initialization would happen here');
  // Note: Table creation requires admin privileges and should be done via Supabase dashboard
  // or migration scripts. This is just a placeholder for documentation.
  
  /*
  SQL to run in Supabase SQL Editor:
  
  CREATE TABLE IF NOT EXISTS trips (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    from_city TEXT NOT NULL,
    to_city TEXT NOT NULL,
    days INTEGER NOT NULL,
   travel_mode TEXT NOT NULL,
   trip_type TEXT NOT NULL,
    budget TEXT NOT NULL,
   transport_data JSONB,
    hotel_data JSONB,
    itinerary_data JSONB,
    total_budget NUMERIC,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );
  
  CREATE INDEX IF NOT EXISTS idx_trips_user_id ON trips(user_id);
  CREATE INDEX IF NOT EXISTS idx_trips_created_at ON trips(created_at DESC);
  */
}
