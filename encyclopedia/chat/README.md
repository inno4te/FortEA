# World chat: switching it on

The chat page (`#/chat`) works straight away in **preview mode**, where messages stay in
one browser (open two tabs to try it). To let people anywhere talk to each other it needs
a free realtime database. It is built for [Supabase](https://supabase.com); the free plan
is enough to start.

## One-time setup (about 10 minutes)

1. Create a free account at supabase.com and a new project (any name, a strong database
   password, the region closest to most of your visitors).
2. In the project, open **SQL Editor > New query**, paste everything from
   `chat/supabase-setup.sql`, and press **Run**.
3. Open **Authentication > Sign In / Providers** and switch on **Allow anonymous sign-ins**.
4. Open **Project Settings > API** and copy the **Project URL** and the **anon public** key.
5. Paste both into `js/chat-config.js` (`supabaseUrl` and `supabaseAnonKey`) and publish.

The anon key is meant to be public; the rules in the SQL file decide what visitors can do.
Never put the `service_role` key in the site.

## Looking after the chat

- **Reports:** Table Editor > `chat_reports` lists every message people reported.
- **Banning someone:** copy their `user_id` from `chat_messages` into a new row of `chat_bans`.
- **Deleting a message:** delete its row in `chat_messages`.
- **Old messages:** the SQL file shows how to delete messages older than 7 days automatically.
- **Age:** visitors confirm they are at least `minAge` (18 by default, in `js/chat-config.js`).

## What visitors get

- Join with a name, a country and the language they read best.
- A World room with a daily culture question, a room for every country, and one-to-one chats.
- A wall of flags showing how many people are online from each country.
- Greetings in each country's languages, emoji, and a Translate button on every message
  (or automatic translation). Translation uses the browser's own translator when its
  language pack is on the device, and otherwise the free MyMemory service.
- Safety: community rules, a word filter, Report and Block on every message, no phone
  numbers, and a limit of 6 messages in 15 seconds.
