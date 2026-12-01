import { createClient } from '@supabase/supabase-js';

// Provide a valid placeholder URL so the client doesn't throw a validation error on initialization
// The Bento Grid component will catch connection errors and fall back to mock data gracefully.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder_key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
