# AI Revenue Concierge — Hackathon MVP

AI Revenue Concierge is a reusable AI chat-and-voice assistant for businesses.
HeatPumps4Pools is the demo template, not the product being sold.

## Included

- AI chat for FAQ, delivery, sizing, product price and stock
- Retell AI voice calling with the same verified business data
- Lead capture for callback and buying intent
- Free sizing-consultation booking saved to Supabase

## Architecture

```text
demo website → TypeScript automation server → OpenAI + Retell + Supabase
```

## Setup

1. Run `automation-server/supabase/schema.sql` in a free Supabase project.
2. Copy `automation-server/.env.example` to `automation-server/.env` and add
   credentials.
3. Inside `automation-server/`, run:

   ```powershell
   npm install
   npm run seed:kb
   npm run seed:products
   npm run dev
   ```

4. Deploy `automation-server/`, then put its HTTPS URL in `demo/index.html`
   as `API_BASE` and in the Retell custom tool URLs.

Detailed scope and the exact removed features are in
[HACKATHON-CHANGES.md](HACKATHON-CHANGES.md).
