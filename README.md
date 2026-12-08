# NFC Review App

Source for the NFC-powered customer review experience.

## Routes
- `/` customer review page
- `/r/:id` customer review page for a shop
- `/admin` shop administration

## Stack
- Static HTML/CSS/JS frontend
- Vercel serverless functions in `api/`
- Supabase database (`shops`, `events`)
- Gemini API for Hinglish review drafts
- Google Places API (optional shop auto-fill)

See [SETUP-GUIDE.md](SETUP-GUIDE.md) before configuring secrets. Never commit API keys or passwords.
