# Hackathon MVP — scope and changes

## Product

**AI Revenue Concierge** is a reusable AI chat-and-voice assistant for small
businesses. It answers questions using only the business's verified knowledge
and product data, captures qualified leads, and books consultations.

HeatPumps4Pools is the working demo business—not the product being sold.

## Kept in the MVP

1. AI web chat: FAQ, delivery, sizing, price and stock answers.
2. Retell voice call: the same assistant and the same verified data.
3. Lead capture: name, phone and buying/callback intent saved to Supabase.
4. Consultation booking: name, phone, preferred date/time saved to Supabase.

## Removed from the MVP

- Customer memory and cross-channel profiles
- Photo upload / model recognition
- Booking lookup, rescheduling and cancellation
- Order tracking, warranty, RMA and returns
- Product catalogue syncing and price-sort edge cases
- HubSpot, SMS, WhatsApp, marketplace and multi-store integrations
- Owner analytics dashboard and voice-to-chat message polling
- n8n and Convex runtime dependencies

These are valid post-hackathon expansion ideas, but they are intentionally not
part of the submitted demo.

## Final architecture

```text
Demo website
  ├─ AI chat ───────┐
  └─ Retell voice ──┼── TypeScript API server ── OpenAI
                    └────────────────────────── Supabase
                                                 ├─ knowledge base
                                                 ├─ 10 demo products
                                                 ├─ leads
                                                 └─ bookings
```

## Supabase setup

1. Create a free Supabase project.
2. Run `automation-server/supabase/schema.sql` in SQL Editor.
3. Copy `automation-server/.env.example` to `.env` and enter the Supabase,
   OpenAI and Retell values. Do **not** put any secret in `demo/index.html`.
4. Run `npm install`, `npm run seed:kb`, then `npm run seed:products` inside
   `automation-server/`.
5. Deploy `automation-server/` to Render/Railway. Put its HTTPS URL in
   `demo/index.html` as `API_BASE` and in the Retell custom-tool URLs.

## Required secrets

Only these values are required, all stored server-side in `.env`:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GROQ_API_KEY` **or** `OPENAI_API_KEY` (Groq is OpenAI-compatible)
- `RETELL_API_KEY`
- `RETELL_AGENT_ID`
- `HP4P_RETELL_TOOL_TOKEN` (a generated random secret)
