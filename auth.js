import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./config.js";

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL)
    && Boolean(SUPABASE_ANON_KEY)
    && !SUPABASE_URL.includes("YOUR_")
    && !SUPABASE_ANON_KEY.includes("YOUR_");
}

export function createSupabaseClient() {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured yet.");
  }

  if (!window.supabase?.createClient) {
    throw new Error("Supabase client could not load.");
  }

  return window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

export async function signUpUser() {
  throw new Error("Supabase sign-up is not implemented yet.");
}

export async function signInUser() {
  throw new Error("Supabase sign-in is not implemented yet.");
}

export async function signOutUser() {
  throw new Error("Supabase sign-out is not implemented yet.");
}

export async function getCurrentUser() {
  throw new Error("Supabase session detection is not implemented yet.");
}
