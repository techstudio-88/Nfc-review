# NFC Review App — Setup

## Required Vercel environment variables
Set these in Vercel → Project → Settings → Environment Variables (Production, Preview, Development as needed):

- `SUPABASE_URL`: project URL
- `SUPABASE_SERVICE_KEY`: Supabase Secret key (or legacy service_role key); never expose it in frontend code
- `ADMIN_PASSWORD`: a strong unique password for the admin page
- `GEMINI_API_KEY`: Google AI Studio API key for Hinglish review generation
- `GOOGLE_PLACES_KEY`: Google Places API (New) key for automatic shop lookup (optional; manual shop details can be used without it)

The ZIP contains the Gemini integration, not the actual API secret. Do not commit secrets to GitHub or send them in chat. Redeploy after changing environment variables.

## Database
The Supabase project must contain `public.shops` and `public.events` with RLS enabled and service_role grants. See [schema.sql](schema.sql). The linked Supabase project already has both tables; check grants/policies if API requests fail.

## Deploy
Import `techstudio-88/Nfc-review` into Vercel (Framework Preset: Other; no build command). Set the environment variables above, then deploy the production branch.

## NFC cards
Create a shop in `/admin`. Write its generated `/r/shop-name` URL to an NFC card using an NFC-writing app. Test the customer page and outgoing Google review link before locking cards.
