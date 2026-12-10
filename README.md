# Nest 🪺

Spending, a wishlist with a cooling-off wait, and a gentle place for brave things. Light and dark themes.

## Run it

```bash
npm install
npm run dev
```

Without a `.env` it works and saves on the device only.

## Turn on Supabase sync

1. Make a new Supabase project.
2. Open SQL Editor → New query, paste everything in `supabase/schema.sql`, and run it.
3. Copy `.env.example` to `.env` and fill in your project URL and anon key (Project Settings → API).
4. Restart `npm run dev`, create an account and sign in.
5. Optional: to skip the confirmation email, turn off Authentication → Providers → Email → "Confirm email".

If this device already has data when you first sign in, it's copied up to Supabase.

## Deploy on Vercel

Import the repo, then add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under Settings → Environment Variables.

## Where things live

| File | What it does |
| --- | --- |
| `src/data/constants.js` | Categories, wait options, price-based wait suggestion, cheer words |
| `src/lib/store.jsx` | All saving and syncing (device + Supabase) |
| `src/screens/Home.jsx` | Month total, ring chart, recent, wishlist peek |
| `src/screens/Expenses.jsx` / `ExpenseSheet.jsx` | Month view, filters, add / edit / delete |
| `src/screens/Wishlist.jsx` / `WishSheet.jsx` | Waiting, "Still want it?", ready to buy, let-go counter |
| `src/screens/Brave.jsx` | Quick drop, the box, one brave thing at a time, tiny steps, brave nest |
| `src/components/ThemeToggle.jsx` | Light / dark switch (remembered per device) |
| `public/bird/` | The bird drawings |
