# Revenue Leak Audit: Self-service assessment

## Implemented user experience
- The existing `/revenue-loss-assessment` page is a four-step calculator, linked from the homepage hero and Revenue Leak Audit section.
- Shows estimated monthly and annual opportunity scenarios, breakdown by missed inquiries, lead response, follow-up, and repetitive work, and recommendations.
- Inputs are not transmitted while visitors calculate, view, or print results.
- On the results screen, visitors can **optionally** request a human review. They supply name, email, and an explicit consent checkbox before submitting.
- The review request sends their selected assessment answers and scenario via the existing official Zoho Web-to-Lead integration. The site only reports success after the Zoho redirect is confirmed, otherwise an error advises using the contact page.
- The submission is a requested service response, not marketing subscription consent. Do not add these contacts to marketing sequences without separate permission.

## Validation
- Non-negative numeric inputs only; conversion rate 0–100%; missed inquiries may not exceed the entered total leads; weekly repeatable hours 0–168; bounded currency and lead fields.
- All scenario results are **modeled opportunities** from unverified, self-reported inputs, not audited business losses or guaranteed recovery. Current multipliers are heuristic assumptions.
- The computation is client-side, with an existing unit test suite for representative cases.

## Deployment and verification
- On merging the feature PR, check CI and production GitHub Pages deployment.
- Manually test mobile and desktop step navigation, invalid numbers, free results, printing, consent unchecked / checked, and success/failure behavior of Zoho form in production.
- Send a consented test lead, verify creation in Zoho and no automatic marketing enrollment, and delete the test lead.
- Validate the new event `revenue_audit_lead_submitted` is recorded only after confirmed acceptance.
- The contact route remains as a fallback.

## Product direction
This is a **free interactive lead magnet**, separate from the planned paid Revenue Leak Report product (which requires a secure backend, Stripe webhooks and confirmed fulfillment). No paid checkout has been implemented as part of this change.
