# Fix "Invalid API Key" - Task List

## ✅ Step 1: Fix `src/lib/emailService.js`
- [x] Replace manual `fetch()` with `supabase.functions.invoke()`
- [x] Remove `"YOUR_ANON_KEY"` default fallback
- [x] Add environment variable validation at module load

## ✅ Step 2: Clean merge conflicts in Edge Functions
- [x] `supabase/functions/send-welcome-email/index.ts`
- [x] `supabase/functions/send-confirmation-email/index.ts`
- [x] `supabase/functions/send-cancelled-email/index.ts`
- [x] `supabase/functions/send-rescheduled-email/index.ts`
- [x] `supabase/functions/send-doctor-notification/index.ts`
- [x] `supabase/functions/send-payment-receipt/index.ts`
- [x] `supabase/functions/send-admin-summary/index.ts`
- [x] `supabase/functions/send-reminder-24h/index.ts`
- [x] `supabase/functions/send-reminder-2h/index.ts`
- [x] `supabase/functions/_shared/emailClient.ts`

## ✅ Step 3: Update `.env.example` with clear instructions
- [x] Create comprehensive `.env.example`


- [ ] Run `npm run build` to rebuild the dist
- [ ] Verify no "Invalid API key" error persists
