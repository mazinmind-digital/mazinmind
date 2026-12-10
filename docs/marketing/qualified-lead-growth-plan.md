# MazinMind Digital — Qualified Lead Growth Plan

**Version:** 1.0  
**Updated:** 2026-12-09  
**Website repository:** https://github.com/mazinmind-digital/mazinmind  
**Website:** https://mazinmind.digital

## Executive direction
Optimize for qualified conversations and booked discovery calls, not raw traffic. The primary commercial wedge is missed-call recovery and speed-to-lead automation for Greater Boston service businesses. Secondary offers are practical CRM/workflow automation and senior cloud/DevOps implementation.

## Ideal customer profile
Prioritize owner-led Greater Boston businesses with meaningful inbound call volume and high-value appointments or jobs:
- HVAC, plumbing, electrical, roofing, restoration, and general contractors.
- Auto repair and other appointment-based local service businesses.
- Teams with 3–50 staff, multiple inbound channels, and no dedicated 24/7 intake team.
- Observable pain: missed calls, slow callbacks, inconsistent estimates/follow-up, manual scheduling, disconnected CRM/calendar tools.

Deprioritize businesses with very low lead volume, no operational owner, no ability to respond to new leads, or expectations of guaranteed revenue.

## Offer and conversion path
1. Homepage hero primary CTA → `/revenue-loss-assessment` (free browser-only assessment).
2. Assessment results → `/contact?interest=revenue-loss-assessment` for human review.
3. Contact page → existing Zoho Web-to-Lead form.
4. Qualify inbound inquiry by industry, monthly lead volume, missed inquiries, current CRM/phone stack, urgency, budget/timeline, and decision authority.
5. Human response with a scoped next step. Do not imply automated follow-up is active until the Zoho workflow is tested.

## Implemented in this change
- Corrected homepage hero audit CTA so it opens the assessment rather than a generic consultation form.
- Kept “See How It Works” as the secondary action.
- Added consent-aware analytics events to both hero CTAs. Existing analytics suppresses analytics until consent is granted.
- Refined homepage hero copy to identify Greater Boston service businesses and contractor/appointment-based audiences.

## SEO priorities
### High-intent search themes
- AI receptionist Boston / Greater Boston
- missed-call text back for contractors
- lead follow-up automation for home service businesses
- AI answering service for HVAC, plumbing, electrical, roofing
- CRM automation for small businesses Boston
- workflow automation consulting Boston

### Technical and content checklist
- Keep one clear H1 per landing page and unique title/meta description/canonical URL.
- Ensure each service page answers a distinct search intent; avoid near-duplicate city pages.
- Add internal links between industry/use-case articles, relevant service pages, the assessment, and contact.
- Keep sitemap routes canonical and verify every URL returns 200; exclude noindex and utility pages.
- Validate Organization/ProfessionalService/FAQ structured data; only mark up visible, accurate content.
- Add descriptive image alt text, compress images, and monitor Core Web Vitals.
- Review Search Console queries, indexing, page experience, and query-to-lead conversion monthly.
- Publish case studies only with customer permission and measured evidence.

## Lead quality and tracking
Track, where consent and current tooling permit: `audit_cta_click`, `landing_page_cta_click`, `contact_start`, `generate_lead`, `book_consultation`, and CRM lifecycle stages (qualified, discovery booked, proposal sent, won/lost).

Primary KPIs:
- Qualified inquiries per month.
- Contact-form completion rate.
- Assessment-to-contact conversion.
- Qualified-lead-to-discovery rate.
- Discovery-to-proposal and proposal-to-win rates.
- Cost per qualified lead when paid campaigns are used.

Do not optimize on page views or email opens alone. Do not send promotional email/SMS without channel-appropriate permission, required disclosures, and functioning opt-out/suppression.

## First 30 days
**Week 1**
- Verify the hero CTA in production and test assessment → contact → Zoho lead.
- Confirm analytics consent behavior and event delivery.
- Confirm Zoho lead owner, required fields, source attribution, and response SLA.
- Review Search Console query/page data and GA4 conversion events.

**Week 2**
- Improve AI receptionist Boston and home-services pages with specific process, fit criteria, FAQs, proof, and clear CTAs.
- Publish one practical guide for contractors: missed-call recovery and estimate follow-up.
- Add internal links from related blog posts to the matching service and assessment.

**Week 3**
- Build a manually researched, small prospect cohort of 20–25 local businesses matching the ICP.
- Record source, fit rationale, public business contact route, and next action.
- Use compliant, individually relevant outreach; no indiscriminate scraping or SMS blasts.

**Week 4**
- Review qualified lead outcomes and search query performance.
- Improve the weakest funnel step based on evidence.
- Run one controlled landing-page CTA test; change one variable at a time.

## Launch gates and known dependencies
- GitHub Pages is static hosting; never place private CRM, AI, payment, or messaging credentials in browser code.
- Revenue Loss Assessment currently runs in the browser and does not save or transmit assessment inputs. Its results CTA is the conversion handoff.
- Zoho Web-to-Lead is present on the contact page; validate submission, duplicate behavior, owner assignment, source, and notification before claiming end-to-end CRM automation.
- No customer case studies, testimonials, guaranteed outcomes, or performance benchmarks without evidence.
- Confirm the live site reflects the deployed commit after CI/CD completes.

## Change log
- 2026-12-09: Fixed homepage hero CTA destination and added consent-aware hero click tracking; clarified ICP language.


## Conversion hardening — 2026-12-09 follow-on

A second pass corrected the service-page lead paths and improved CRM context:
- Boston AI receptionist page's project CTA now carries `interest=ai-receptionist-boston` into the contact form.
- Home-services page CTAs now route to the receptionist demo, the Revenue Loss Assessment, or a service-specific contact path instead of falling through to the generic consultation route.
- Assessment results' human-review CTA now emits the consent-aware `request_audit` event.
- Contact page now asks for industry, approximate monthly inquiry volume, current CRM/phone stack, and target timeline; its displayed email now matches the primary contact address.
- Zoho Web-to-Lead form prompts for useful project context and adds a whitelisted service-interest label to the Description field at submission time. This preserves the existing Zoho field contract and avoids inventing new CRM custom fields.

These changes are committed to `main`. Validate the live CTA destinations and submit a controlled test lead before treating the Zoho handoff as verified. Analytics remains consent-gated. No automated nurture or SMS was enabled.


## Messaging accuracy review — 2026-12-09

Reviewed the public-facing capability language against the current implementation status. Updated the homepage workflow and benefits sections plus the home-services page to describe these as configurable workflows and potential outcomes, rather than implying every phone/SMS/CRM integration is already live. The Boston AI receptionist page already discloses that the browser demo is simulated and live integrations require separate configuration and testing. Preserve that distinction in future marketing copy and sales conversations.
