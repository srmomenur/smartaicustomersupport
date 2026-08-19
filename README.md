# HeatPumps4Pools — Automation Service Roadmap

**Client:** HeatPumps4Pools (heatpumps4pools.com)
**Business:** UK/Europe swimming pool heat pump, dehumidifier, chemical, and accessory retailer. Basildon, Essex based. Residential, commercial, and trade/bulk customers. Highly seasonal demand (spring/summer peak), quote-based sizing process, WooCommerce catalog spanning heat pumps, indoor pool design, above-ground pools, koi ponds, and ice baths.
**Relationship:** Existing client.
**Prepared:** 2026-07-18

## Context

A site audit on 2026-07-18 found: WordPress + WooCommerce + Elementor/Woodmart stack, HubSpot already installed (`hs-scripts.com/146766853`) but likely underused, a static (non-instant) free sizing/quote form, only ~78 Google reviews despite years of "award-winning" claims, no `Product`/`AggregateRating`/`Organization` structured data despite displaying ratings on-page, a heavy homepage (617KB HTML, 140 scripts, 105 stylesheets — Core Web Vitals risk), phone support limited to Mon–Fri 9–5, thin blog/content cadence, and no visible cart-abandonment or installation-booking automation.

Everything below assumes their current funnel: **sizing form / phone enquiry → manual quote → manual follow-up → sale**, with a trade account channel running in parallel to residential, and strong underlying seasonality (their own homepage messaging — "Make The Most Of Summer" — confirms demand is weather- and season-driven).

**⚠️ Deep-crawl update (2026-07-18, second pass — see `04-Deep-Audit-Gaps.md`):** several assumptions above needed correcting, and three new services were found:
- **It's a multi-store group, not one store** — HeatPumps4Pools Ltd also owns thewoodenpoolstore.co.uk and woodenpondstore.co.uk, plus an eBay UK store, and sells via Amazon and B&Q marketplace. All e-commerce services should be scoped group-wide (see #11).
- **The primary sizing form is broken** — `/heat-pump-sizing-form/` is a placeholder ("Question 1/2/3" fields, no submit handler); the working variants run **WPForms**, not HubSpot, so *no* lead channel natively reaches the CRM (corrects #3's premise).
- **HubSpot tracking is only partially installed** — present on product pages, absent from homepage and contact page.
- **They already advertise an "AI Chat and Assistant"** on `/technical-support/` that doesn't exist (dead tile, no widget loads) — strengthens #1's pitch.
- **The trade portal already exists** at trade.heatpumps4pools.com — re-scopes #10-G5 from "build" to "finish + automate around it".
- **Product schema partially exists** (Product/Offer JSON-LD is live); the real gap is AggregateRating (zero on-site reviews) and Organization schema — refines #2 and #6.

---

## Service Roadmap
*(Originally scoped as 10 items; #1 and #2 have since been merged into one flagship build — see below. The 2026-07-18 deep crawl added #11–#13 and corrected several premises — corrections are marked inline and detailed in `04-Deep-Audit-Gaps.md`.)*

### 1. AI Concierge Widget — Chat + Voice, Live-Data Grounded (flagship)
**Problem:** Confirmed via audit — zero live chat, zero booking calendar, sizing form gives no instant result, phones staffed Mon–Fri 9–5 only. Every enquiry (price, stock, sizing, installation/support booking) routes to "call or email us," and pool-heating buying is impulse/weather-driven, so evenings and weekends are pure lost leads.
**Solution:** A single AI concierge exposed through two channels sharing one brain — a chat widget embedded on-site (reference: Speedy iRepair's dual chat+call widget) and a voice agent (Retell AI, same pattern as CoolReceptionist/ServiceVoice) covering click-to-call and after-hours phone overflow. Both are grounded in **live** data only — real-time WooCommerce stock/pricing and a new booking/scheduling system (built as part of this, since none exists today) — so it quotes, checks stock, and books installation/support/design-consult appointments with zero guessing. Every conversation logs to HubSpot. A dashboard shows call/chat volume, topics asked, bookings made, and after-hours leads captured.
**Why profitable:** Captures after-hours/weekend leads that currently convert to zero (pure incremental revenue), lifts quote-to-close by removing reply delay, frees staff from repetitive price/stock calls, and makes their existing HubSpot spend actually work.
**Pitch strengthener (deep crawl):** their `/technical-support/` page *already advertises* a "Chat and AI Assistant" ("our AI support tool can handle many questions right away") plus "WhatsApp Support — Coming Soon" — but the tile is a dead box and no chat widget exists. The pitch is literally **"make the thing you already promise customers real."**
**Priority:** Highest — lead with this. Full architecture and phased build plan: see `01-AI-Concierge-Widget-Plan.md` in this folder.

### 2. Review Generation Automation
**Problem:** ~78 Google reviews is thin for a brand claiming multi-year "award-winning" status — a weak trust signal at the exact moment a buyer is comparing suppliers.
**Solution:** Automated post-delivery/post-install SMS + email review request (same pattern as the Review Engine build), funneled to Google **and to WooCommerce product reviews** — they currently have essentially zero on-site reviews, which is what blocks `AggregateRating` star snippets (see #6 and `04-Deep-Audit-Gaps.md` B6).
**Why profitable:** More reviews compounds their strongest trust signal and improves local/organic ranking — more inbound leads at zero extra ad spend.
**Priority:** High.

### 3. Lead Processing Automation — Capture → CRM → SMS Campaign → Hot-Lead Handoff
**Problem:** ~~Two disconnected lead channels, one already in HubSpot~~ **Corrected by deep crawl (see `04-Deep-Audit-Gaps.md` B1/B2): it's worse.** The working sizing forms run WPForms (form #10435) — same as `/contact-us/` — so **no lead channel natively reaches HubSpot at all**, and the HubSpot tracking script is missing from the homepage and contact page. On top of that, the main `/heat-pump-sizing-form/` page is a broken placeholder that silently eats leads. Every lead waits for a human to notice an email and manually triage it, with no way to tell a hot buyer from a browser.
**Solution:** Fix the broken sizing form, then an n8n pipeline ingesting **all WPForms channels** into one HubSpot contact record (plus sitewide HubSpot script fix), applying rule-based lead scoring, running a staged SMS campaign (instant ack → value message → nudge → final check-in), and escalating to a human the moment a lead's score crosses the hot threshold — full dossier, HubSpot task, owner assignment, SMS drip auto-paused so the bot and the rep don't collide.
**Why profitable:** Recovers a lead channel (WPForms) that currently has zero CRM trace, speeds first response enough to beat comparison-shopping competitors, and protects sales time by only pulling humans in for leads that have already shown real buying signals.
**Priority:** High. Full architecture and phased build plan: see `02-Lead-Processing-Automation-Plan.md` in this folder.

### 4. Trade/B2B Lead Enrichment & Nurture
**Problem:** Trade accounts run alongside residential sales but appear to share the same generic funnel — bulk/installer buyers have different needs (volume pricing, lead times, account terms) and get lost in a residential-tuned process.
**Solution:** B2B lead enrichment (Apollo-style pattern) and a separate nurture track for trade/installer accounts distinct from residential drip sequences.
**Why profitable:** Trade orders are higher-volume, repeat-purchase relationships — a dedicated funnel increases both conversion and lifetime value per account.
**Priority:** Medium-High.

### 5. WooCommerce Cart Recovery, Back-in-Stock & Installation Booking Automation
**Problem:** No visible cart-abandonment recovery on the WooCommerce catalog, no back-in-stock alerts on popular models, and no automated scheduling for their installation/servicing offering.
**Solution:** Abandoned cart email/SMS sequences, back-in-stock alerts, and automated booking/reminder flow for installation and servicing appointments.
**Why profitable:** Recovers cart value that is currently pure lost revenue, and reduces no-shows/scheduling friction on a paid service line (installation).
**Priority:** Medium.

### 6. Structured Data / Technical SEO Schema Automation
**Problem (refined by deep crawl):** Product/Offer JSON-LD *does* exist on product pages via Yoast — the real gaps are `AggregateRating`/`Review` markup (blocked by having ~zero on-site product reviews — fixed by #2 feeding Woo reviews) and `Organization` schema sitewide. The displayed 4.7★ trust signal still never reaches Google results.
**Solution:** n8n + WP REST API workflow that auto-injects and maintains Review/AggregateRating/Organization schema across the WooCommerce catalog as products and reviews change, plus SEO hygiene fixes (stale `/home-2/` in sitemap, duplicate `/trade/` + `/trade-account/` pages).
**Why profitable:** Rich snippets (star ratings in search results) reliably lift organic click-through rate — free traffic gain, no dev hours spent per product going forward.
**Priority:** Medium.

### 7. Site Health & Performance Monitoring
**Problem:** The homepage is heavy (617KB HTML, 140 scripts, 105 stylesheets) — a real Core Web Vitals risk that can quietly suppress rankings and mobile conversion, and WordPress/WooCommerce stores are a common malware/spam-injection target (seen firsthand on another client this week).
**Solution:** Scheduled n8n workflow polling uptime, SSL, sitemap/robots.txt integrity, WP core file hashes, and Core Web Vitals scores; alerts on regressions or anomalies via Slack/SMS.
**Why profitable:** Cheap to run, prevents a five-figure loss scenario (blacklisting, downtime during peak season, emergency cleanup) and catches slow performance decay before it costs rankings.
**Priority:** Medium.

### 8. AI Content & SEO Buying-Guide Pipeline
**Problem:** Blog output is thin — a missed opportunity given how much technical buyer education this category needs (sizing, running costs, installation, environmental benefits).
**Solution:** Automated content pipeline (same pattern as the DishCraft AI build) generating buying guides and FAQ content seeded from real customer questions and support tickets.
**Why profitable:** Compounds over months — more long-tail organic traffic means cheaper leads than paid ads, and reinforces their "specialist advisor" positioning.
**Priority:** Medium-Low.

### 9. Weather-Triggered Seasonal Demand & Ad Automation
**Problem:** Their own messaging ("Make The Most Of Summer") confirms demand is weather-driven, but there's no visible system reacting to that in real time — pricing, ad spend, and email campaigns appear to run on a fixed calendar, not actual conditions.
**Solution:** n8n workflow watching UK weather forecasts/heatwave alerts and triggering timed ad-spend boosts, "pool ready by the weekend" email/SMS campaigns, and inventory alerts for fast-moving models ahead of demand spikes.
**Why profitable:** Converts a structural feature of their business (weather-driven demand) into a targeting edge competitors aren't using — better-timed spend without spending more, and fewer missed-sale stockouts during short seasonal windows.
**Priority:** Lower — strategic differentiator, best pitched once trust is established.

### 10. E-commerce Ops & Support Hub Suite ⭐ (second-pass deep-dive, 2026-07-18)
**Problem:** Confirmed via second audit — their `help.heatpumps4pools.com` portal is HubSpot Service Hub, **half-built and stalled** (root URL 404s from their own support page link, placeholder emails, thin KB), support SLA is 48 hours, freight delivery runs on phone tag and manual international quotes, 521 products/131 categories are maintained by hand, warranties have no registration system, and trade accounts are 100% call/email.
**Solution:** Five-part suite — (G1) finish + automate their stalled Service Hub with AI ticket triage (deep crawl adds: ticket submission currently sits behind a HubSpot **login wall** at `_hcms/mem/login`, and the KB root URL 404s while `/knowledge-base` is live — friction removal is part of G1), (G2) order-to-doorstep fulfillment automation with damage-claim prevention, (G3) warranty registration & claims system that builds a serviceable install base, (G4) supplier→catalog price/stock data pipeline, (G5) ~~build a trade portal~~ **re-scoped**: trade.heatpumps4pools.com already exists (one-click ordering, tiered discounts to 20%, 30-day credit) — verify/finish it and automate around it (credit-application workflow, B2B reorder nurture, trade pricing sync).
**Why profitable:** G1 is the easiest sale possible — it's *their own half-finished project*, publicly promised to customers. The rest each kill a named manual workflow their staff performs today, and G3 creates recurring servicing/parts revenue they currently don't capture.
**Priority:** G1 = door-opener alongside the flagship. Full findings and plans: see `03-Ecommerce-Ops-Gold-Services.md` in this folder.

### 11. Multichannel / Multi-Store Sync Hub ⭐ (deep-crawl find, 2026-07-18)
**Problem:** HeatPumps4Pools Ltd is a **group**, not one store — it also owns thewoodenpoolstore.co.uk and woodenpondstore.co.uk (same Ltd, same Basildon unit), runs an eBay UK store (`ebay.co.uk/str/heatpumps4pools`), and sells via Amazon and B&Q marketplace (channels listed on their own returns form). No visible sync layer: stock, pricing, orders, returns, and reviews are managed per-channel by hand.
**Solution:** n8n multichannel hub — single source of truth for stock/pricing pushed to all stores and marketplace listings, unified order ingestion into one ops view/CRM, consolidated cross-channel support and returns.
**Why profitable:** Prevents overselling and stale marketplace prices, kills triple data entry, and roughly doubles the realistic scope of #5, #10-G2 and #10-G4 — the single biggest expansion of deal size found in the audit.
**Priority:** Flagship-tier. Scope every e-commerce service group-wide. Details: `04-Deep-Audit-Gaps.md` A1.

### 12. Returns / RMA Automation (deep-crawl find)
**Problem:** Returns are paper-based — WPForms submission, then the customer must **print the emailed copy and put it in the box**. No RMA numbers, no status tracking, no restock workflow, across all six sales channels.
**Solution:** RMA portal + n8n workflow: auto-issued RMA numbers, return labels, status emails/SMS, inspection/restock/refund branches, cross-channel intake.
**Why profitable:** Nameable manual-work kill; fewer lost returns; faster refunds protect reviews. Details: `04-Deep-Audit-Gaps.md` A2.

### 13. Competitor Price-Match Automation (deep-crawl find)
**Problem:** The public "price match promise" ("lowest on the internet") is serviced manually — customers email a URL and staff "look at it," Mon–Fri 9–5.
**Solution:** n8n price monitoring of the top ~50 SKUs with margin guardrails, auto-drafted match/beat responses for approval, undercut alerts.
**Why profitable:** Kills a manual research task and turns a reactive promise into proactive pricing intelligence. Details: `04-Deep-Audit-Gaps.md` A3.

---

## Suggested Sequencing

0. **Free-fix door-openers** (from `04-Deep-Audit-Gaps.md` A4) — fix the broken `/heat-pump-sizing-form/` (placeholder fields, no submit handler — silently eating leads today), redirect the 404ing help-portal root to `/knowledge-base`, deploy the HubSpot script sitewide. Near-zero cost, proves competence, earns admin access.
1. **#10-G1 Finish their stalled Support Hub** (incl. removing the ticket login wall) — the door-opener. It's their own half-finished, customer-promised project; cheap to deliver, instant visible win, and it gets us working access to their HubSpot portal that everything else plugs into.
2. **#1 AI Concierge Widget (chat + voice)** — the flagship revenue lever, pitched as "the AI assistant your support page already advertises." See `01-AI-Concierge-Widget-Plan.md`.
3. **#3 Lead Processing pipeline** (see `02-Lead-Processing-Automation-Plan.md`, corrected scope: WPForms→HubSpot for *all* forms) + **#2 Review automation** (Google + on-site Woo reviews) — compounding wins on the HubSpot foundation from step 1.
4. **#10-G2 Fulfillment automation** + **#10-G3 Warranty system** — kill the biggest manual-work centers, create the recurring-revenue install base.
5. **#11 Multichannel sync hub** (folds in #10-G4 catalog pipeline) + **#4 Trade nurture / #10-G5 Trade-portal finish & automation** + **#5 Cart recovery** — group-wide operational depth.
6. **#12 RMA automation** + **#13 Price-match automation** — nameable manual-work kills, natural upsells once trusted.
7. **#6 Schema** + **#7 Site health monitoring** — technical foundation protecting the gains.
8. **#8 Content pipeline** + **#9 Weather-triggered automation** — retainer-tier strategy layer.
