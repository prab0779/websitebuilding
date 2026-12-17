import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/database';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please set up your Supabase project.');
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    flowType: 'pkce',
    detectSessionInUrl: true,
  },
});

export function getItemImageUrl(emoji: string): string {
  if (!emoji) return '';
  if (emoji.startsWith('http')) return emoji;
  // Bundle-time base path (e.g. /websitebuilding/ on GitHub Pages) must prefix
  // root-absolute asset names or the images 404 under the subdirectory.
  const filename = emoji.replace(/^\.?\//, '');
  return `${import.meta.env.BASE_URL}${filename}`.replace(/\/\//g, '/');
}