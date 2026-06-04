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

export async function signUpUser(email, password) {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
}

export async function signInUser(email, password) {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOutUser() {
  const supabase = createSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser() {
  const supabase = createSupabaseClient();
  const { data } = await supabase.auth.getSession();
  return data.session ? data.session.user : null;
}