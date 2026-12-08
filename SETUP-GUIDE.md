# NFC Review App: पूरा Setup (Supabase + Vercel)

## 0. पहले ये करें
पुरानी review.js वाली Gemini key delete करें। कोई भी key code या GitHub में न लिखें।

## 1. Supabase (database)
1. supabase.com > New project (region: Mumbai)।
2. SQL Editor > New query > नीचे वाला पूरा code paste करके Run:

```sql
create table if not exists public.shops (id text primary key, data jsonb not null);
create table if not exists public.events (n bigserial primary key, shop text not null, kind text not null, msg text, at timestamptz default now());
alter table public.shops enable row level security;
alter table public.events enable row level security;
grant select, insert, update on public.shops to service_role;
grant select, insert on public.events to service_role;
grant usage, select on sequence public.events_n_seq to service_role;
```
3. Project Settings से दो चीज़ें copy करें: Project URL, और API Keys में से Secret key (या service_role)।
   anon / publishable key नहीं लेनी।

## 2. Google keys
- Gemini: aistudio.google.com > Get API key
- Places: console.cloud.google.com > project > billing चालू > "Places API (New)" Enable > Credentials > API key.
  Key को सिर्फ़ Places API (New) तक restrict करें, और budget alert लगाएँ।

## 3. Vercel (hosting)
तरीका A (computer): zip unzip करें, Node.js install करें, उस folder में:
```bash
npx vercel login
npx vercel --prod
```
तरीका B: folder को private GitHub repo में डालें > Vercel > Add New > Project > Import.
Framework: Other. Build command खाली।

फिर Settings > Environment Variables में (Production) ये डालें:
```
SUPABASE_URL=https://YOUR-PROJECT.supabase.co
SUPABASE_SERVICE_KEY=your-secret-or-service_role-key
ADMIN_PASSWORD=choose-a-long-password
GEMINI_API_KEY=your-new-gemini-key
GOOGLE_PLACES_KEY=your-places-api-key
```
Variables डालने के बाद **Redeploy ज़रूरी है**।

## 4. पहली दुकान
1. https://YOUR-SITE.vercel.app/admin खोलें, password डालें।
2. Maps link या details paste करें, जाँचें, Submit करें।
3. जो /r/shop-name link मिले, उसे "NFC Tools" app से card पर लिखें (Write > Add record > URL)।
4. Card lock करने से पहले अच्छे से test करें। Domain बाद में न बदलना पड़े, इसलिए अपना domain पहले ही जोड़ लें।

## 5. Test checklist
- Tap animation के बाद सही दुकान दिखे
- Post on Google से उसी दुकान का review box खुले, paste हो
- Instagram और बाकी links खुलें
- Admin > Show all shops > Edit में counts और feedback दिखें

## 6. दिक्कत आए तो
- Wrong password: ADMIN_PASSWORD जाँचें, Redeploy करें
- Database error 401/403: secret key और ऊपर वाली grant lines जाँचें
- Auto-fill नहीं: Places key, billing और API enable जाँचें
- हर बार एक जैसा review: Gemini key जाँचें (Vercel > Logs)

## 7. AI assistant के लिए prompt (ज़रूरत हो तो copy करें)
```
मेरे पास एक NFC review app है: static index.html और admin.html, Vercel functions api/shop.js,
api/review.js, api/event.js, api/_db.js, और Supabase tables shops, events (schema.sql)।
मुझे SETUP-GUIDE.md के हिसाब से Supabase और Vercel पर इसे deploy करने में एक-एक step मदद करो।
हर step के बाद मेरे जवाब का इंतज़ार करो। कोई secret key chat में मत माँगो।
कुछ बनाने, बदलने या खर्च वाले काम से पहले मुझसे पूछो।
Error आए तो पहले Vercel logs देखो, फिर सबसे छोटा fix बताओ।
```

## Code कहाँ है
index.html (customer page), admin.html, original-index.html (आपकी पुरानी file), api/ (server), vercel.json (/admin और /r/ links)।
