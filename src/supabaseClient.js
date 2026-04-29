import { createClient } from "@supabase/supabase-js";

// --- REPLACE THESE WITH YOUR ACTUAL SUPABASE CREDENTIALS ---
// You can find these in your Supabase Project Settings > API
const SUPABASE_URL = "https://drrtpeyksiutuhgmetce.supabase.co/rest/v1/";
const SUPABASE_PUBLIC_KEY = "sb_publishable_RraqP-KMAYwqdbJQSOWKFw_1F28EUri";
// -----------------------------------------------------------

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY);
