import type { ZohoLeadInput } from "./zohoForms";

export const interests = ["AI receptionist / missed calls", "Lead follow-up automation", "Revenue loss assessment", "AI consulting & automation", "Cloud / DevOps", "Other"] as const;

export type Intake = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  interest: string;
  details: string;
  timeline: string;
  consent: boolean;
};

export const initialIntake: Intake = { firstName: "", lastName: "", email: "", phone: "", company: "", interest: interests[0], details: "", timeline: "Exploring options", consent: false };

export function buildReceptionistLead(values: Intake): ZohoLeadInput {
  if (!values.consent || !values.firstName.trim() || !values.lastName.trim() || !values.company.trim() || !values.details.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) || !interests.includes(values.interest as typeof interests[number])) {
    throw new Error("Please complete your contact details, select a service, and confirm consent.");
  }
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    company: values.company.trim(),
    description: [
      "Source: MazinMind website receptionist",
      "Service interest: " + values.interest,
      "Timeline: " + values.timeline,
      "Inquiry: " + values.details.trim(),
      "Consent: Visitor requested follow-up about this inquiry (not marketing or SMS consent)."
    ].join("\n"),
  };
}

