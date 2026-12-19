# MazinMind website receptionist — website MVP

The site-wide panel uses the existing approved knowledge answers and the MazinMind-specific follow-up intake. This is a live web intake, not the separate simulated caller demo and not an unrestricted AI model or telephone system.

## Lead routing

- The user explicitly chooses Request follow-up and enters name, email, company, optional phone, service interest, timeline and summary.
- The form requires permission to respond to the inquiry (not SMS or marketing consent). No transcript or automatic contact submission.
- Existing Zoho Web-to-Lead helper submits the approved fields; the description includes the receptionist source and qualification details. Confirmation is shown only on the expected same-origin redirect. A failed confirmation is labeled uncertain, with direct-contact fallback and no automatic retries.
- Input is in component memory only, not browser storage. Third-party tenant chat configurations do not expose MazinMind's lead form.
- The site CSP allows the existing Zoho CRM host as a frame destination. No new keys, backend or provider costs.

## Public paths

- /ai-receptionist — service page and entry to the website receptionist.
- /ai-receptionist-demo — separate sample-only simulation.
- /chat?mode=visitor&site=mazinmind — standalone receptionist.
- /chat?mode=intake&site=mazinmind — direct human follow-up form.

## Verification

Unit tests check qualification mapping and consent. Playwright intercepts Zoho submission and mocks its confirmation redirect using synthetic data, checks mobile width, and verifies that an unrelated tenant is not offered CRM intake. The test does not write to production CRM. Confirm an actual synthetic lead in Zoho during authorized production acceptance.

## Remaining production gates

The separate receptionist demo repository already contains a Cloudflare Workers AI backend prototype and a security review. Public generative AI requires an approved identity/abuse-control model, validated Turnstile and quotas, privacy and retention approval, and deployment testing. Do not enable model inference or send inquiry PII to model providers until those gates are addressed.

Inbound phone/SMS, appointment booking, customer-specific credentials, multi-tenant authenticated data and dashboards are not enabled by this change. Continue using the existing integration architecture and security review before connecting those systems.
