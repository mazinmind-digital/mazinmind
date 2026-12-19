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

## December 2026 calculation corrections

Version `2026-12-v2` intentionally separates **potential sales revenue** from the **value of freed staff capacity**:
- Missed-lead value = missed inquiries × average sale × conversion rate.
- Response scenario = (total inquiries − missed inquiries) × average sale × conversion rate × a hypothetical response factor.
- Follow-up scenario = remaining contacted-lead value after the response factor × a hypothetical follow-up factor. This is sequential to avoid counting the same prospective sale twice.
- Potential monthly sales revenue = missed-lead + response + follow-up opportunities. Annualized × 12.
- Illustrative low/high = 60%/140% of that annual midpoint. It is NOT a statistically derived confidence interval or a forecast.
- Staff capacity value = repetitive hours/week × 30% × loaded hourly cost × 4.33 weeks/month. It is **not** added to potential sales revenue. It is not proof of cash savings.
- Response factors: 3% (within 15 min), 7% (within 1h), 12% (same day), 20% (next day). Follow-up factors: 2% (consistent), 6% (partial), 12% (manual). These are illustrative assumptions, not researched benchmarks.
- Revenue ≠ gross profit; calculation does not account for fulfillment capacity, contribution margin, actual lead qualification, or incremental acquisition costs. Use the human review to ground assumptions in evidence before claiming impact.

## Conversion and accessibility regression tests
- `e2e/revenue-assessment.spec.ts` exercises keyboard-accessible form labels, step validation, non-overlapping results, a PDF-friendly print view, and **mocked** Zoho submission only after consent.
- `src/lib/revenueAssessment.test.ts` includes zeros, boundary checks, and rejected invalid data.
- The completion event `audit_assessment_completed` is emitted only if visitors have already consented to analytics, and the confirmed Zoho request event remains `revenue_audit_lead_submitted`.
- To test production CRM receipt, use a separately authorized dummy lead and verify it in Zoho; simulated Playwright redirects **do not** prove production CRM delivery.
- The paid Revenue Leak Report product is a separate application and remains subject to `MD-28` acceptance gates. Do not conflate this free tool with paid report fulfillment.

## PDF printing
The report hides form/navigation controls and prints with readable white-background typography via scoped `@media print` CSS. Browser print-to-PDF is a local export; it is not a backend-generated, securely hosted report.
