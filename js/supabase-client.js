import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://hwjjlzevcqcbdzadzsiq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_KZtmlUCuTdM3uRxmBxLL-A_RhPHVJIy";

// Use PKCE explicitly. The auth page exchanges the returned one-time code
// itself so the callback cannot race the page's session restoration logic.
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    flowType: "pkce",
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false
  }
});
