/* ===================================================================
   FORTE EA — chat settings
   The world chat runs on a free Supabase project. Paste its Project URL
   and its anon (public) key below; both are safe to publish, because the
   database rules in chat/supabase-setup.sql decide what anyone can do.
   Leave them empty and the chat runs in preview mode on this device only.
   =================================================================== */
window.FEA_CHAT_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  minAge: 18,            /* visitors confirm they are at least this old */
  maxLength: 500,        /* longest message, in characters */
  historyHours: 48       /* how far back a room's history loads */
};
