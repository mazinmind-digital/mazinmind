import { FormEvent, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { submitZohoLead, type ZohoLeadInput } from "@/lib/zohoForms";

import { buildReceptionistLead, initialIntake, interests, type Intake } from "@/lib/receptionistIntake";

export function ReceptionistIntake({ onBack }: { onBack: () => void }) {
  const [values, setValues] = useState<Intake>(initialIntake);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "uncertain">("idle");
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const update = <K extends keyof Intake,>(key: K, value: Intake[K]) => setValues((current) => ({ ...current, [key]: value }));
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlight.current || status !== "idle") return;
    let lead: ZohoLeadInput;
    try {
      lead = buildReceptionistLead(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check your contact details.");
      return;
    }
    inFlight.current = true;
    setError("");
    setStatus("sending");
    try {
      await submitZohoLead(lead);
      setValues(initialIntake);
      setStatus("sent");
    } catch {
      setStatus("uncertain");
    } finally {
      inFlight.current = false;
    }
  };
  if (status === "sent") return (
    <div className="mm-receptionist-intake space-y-4 text-center" role="status">
      <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
      <h3 className="text-2xl font-display font-bold">Inquiry received</h3>
      <p className="text-sm text-muted-foreground">Your inquiry was confirmed by our contact form. A MazinMind team member can follow up. No appointment has been booked.</p>
      <button type="button" className="mm-intake-submit" onClick={() => setStatus("idle")}>Start a new inquiry</button>
      <button type="button" className="text-sm text-primary underline" onClick={onBack}>Back to receptionist</button>
    </div>
  );
  if (status === "uncertain") return (
    <div className="mm-receptionist-intake space-y-4" role="alert">
      <h3 className="text-xl font-bold text-primary">We couldn't confirm delivery</h3>
      <p className="text-sm text-muted-foreground">Your inquiry may already have been received. To avoid duplicates, contact us directly at <a className="text-primary underline" href="mailto:info@mazinmind.digital">info@mazinmind.digital</a> or <a className="text-primary underline" href="tel:+16174538776">617-453-8776</a> before trying again.</p>
      <button type="button" className="mm-intake-submit" onClick={onBack}>Back to receptionist</button>
    </div>
  );
  const disabled = status === "sending";
  return (
    <form className="mm-receptionist-intake" onSubmit={submit}>
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Contact the team</p>
        <h3 className="mt-1 text-xl font-display font-bold">Tell us what you need</h3>
        <p className="mt-1 text-xs text-muted-foreground">Your details will go to MazinMind's Zoho CRM when you submit, not to an AI model. Please don't share credentials or sensitive information.</p>
      </div>
      <fieldset disabled={disabled} className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <label>First name<input required autoComplete="given-name" maxLength={80} value={values.firstName} onChange={e => update("firstName", e.target.value)} /></label>
          <label>Last name<input required autoComplete="family-name" maxLength={80} value={values.lastName} onChange={e => update("lastName", e.target.value)} /></label>
        </div>
        <label>Email<input required type="email" autoComplete="email" maxLength={120} value={values.email} onChange={e => update("email", e.target.value)} /></label>
        <label>Phone (optional)<input type="tel" autoComplete="tel" maxLength={40} value={values.phone} onChange={e => update("phone", e.target.value)} /></label>
        <label>Company<input required autoComplete="organization" maxLength={100} value={values.company} onChange={e => update("company", e.target.value)} /></label>
        <label>What are you interested in?<select value={values.interest} onChange={e => update("interest", e.target.value)}>{interests.map(interest => <option key={interest}>{interest}</option>)}</select></label>
        <label>Timeline<select value={values.timeline} onChange={e => update("timeline", e.target.value)}><option>Exploring options</option><option>Within 30 days</option><option>Within 90 days</option><option>As soon as possible</option></select></label>
        <label>What should we know?<textarea required rows={4} maxLength={1000} placeholder="Example: We miss calls after hours and need a better follow-up process." value={values.details} onChange={e => update("details", e.target.value)} /></label>
        <label className="mm-intake-consent"><input type="checkbox" required checked={values.consent} onChange={e => update("consent", e.target.checked)} /><span>I agree that MazinMind may use these details to respond to my inquiry. <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline">Privacy policy</a>.</span></label>
      </fieldset>
      {error ? <p className="mt-3 text-sm text-destructive" role="alert">{error}</p> : null}
      <button type="submit" className="mm-intake-submit mt-4" disabled={disabled || !values.consent}>{disabled ? <><Loader2 size={17} className="animate-spin" /> Sending inquiry…</> : <>Send inquiry <ArrowRight size={17} /></>}</button>
      <p className="mt-3 flex items-start gap-1 text-xs text-muted-foreground"><ShieldCheck size={14} className="shrink-0" /> No calls, texts, bookings, or subscriptions are automatically created.</p>
    </form>
  );
}
