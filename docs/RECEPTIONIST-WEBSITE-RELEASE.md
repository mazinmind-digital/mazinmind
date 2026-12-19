# MazinMind website receptionist — website MVP

The site-wide panel uses the existing approved knowledge answers and the MazinMind-specific follow-up intake. This is a live web intake with optional model-assisted topic routing, not the separate simulated caller demo and not an unrestricted AI model or telephone system.

## Lead routing

- The user explicitly chooses Request follow-up and enters name, email, company, optional phone, service interest, timeline and summary.
- The form requires permission to respond to the inquiry (not SMS or marketing consent). No transcript or automatic contact submission.
- Existing Zoho Web-to-Lead helper submits the approved fields; the description includes the receptionist source and qualification details. Confirmation is shown only on the expected same-origin redirect. A failed confirmation is labeled uncertain, with direct-contact fallback and no automatic retries.
- Input is in component memory only, not browser storage. Third-party tenant chat configurations do not expose MazinMind's lead form.
- The site CSP allows the existing Zoho CRM host as a frame destination. The public Turnstile sitekey is not a secret. The verification secret lives in the Worker secret store; the website AI endpoint has an application quota and no paid-provider fallback.

## Public paths

- /ai-receptionist — service page and entry to the website receptionist.
- /ai-receptionist-demo — separate sample-only simulation.
- /chat?mode=visitor&site=mazinmind — standalone receptionist.
- /chat?mode=intake&site=mazinmind — direct human follow-up form.

## Verification

Unit tests check qualification mapping and consent. Playwright intercepts Zoho submission and mocks its confirmation redirect using synthetic data, checks mobile width, and verifies that an unrelated tenant is not offered CRM intake. The test does not write to production CRM. Confirm an actual synthetic lead in Zoho during authorized production acceptance.

## Remaining production gates

The separate receptionist repo now includes the protected website classifier Worker. On the canonical production origin only, a visitor can opt in to enhanced AI routing. The provider receives only a capped public question, verified by Turnstile; the model returns an allowlisted topic ID, never a generated reply. The frontend displays an approved answer and uses local knowledge on any model error (including quota or failed verification). The Worker stores only aggregate budget counters. No CRM details go to the model. Production acceptance requires a successful real Turnstile request and replay rejection; review account usage, vendor terms and privacy policy before broad rollout. The earlier security gates remain for production customer data and multi-tenant systems.

Inbound phone/SMS, appointment booking, customer-specific credentials, multi-tenant authenticated data and dashboards are not enabled by this change. Continue using the existing integration architecture and security review before connecting those systems.
