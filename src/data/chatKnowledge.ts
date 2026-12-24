export type ChatMode = "visitor" | "install";

export type ChatLink = { label: string; href: string };

export type ChatReply = {
  answer: string;
  links?: ChatLink[];
  nextPrompts?: string[];
};

export type ChatTenant = {
  id: string;
  displayName: string;
  industry: string;
  greeting: string;
  visitorPrompts: string[];
  knowledge: KnowledgeEntry[];
};

type KnowledgeEntry = {
  id: string;
  keywords: string[];
  answer: string;
  links?: ChatLink[];
  nextPrompts?: string[];
};

const installSnippet = `<script src="https://mazinmind.digital/mazinmind-chat.js" data-site="james-corkery" data-mode="visitor" defer></script>`;

const commonInstallKnowledge: KnowledgeEntry[] = [
  {
    id: "install-chat",
    keywords: ["install", "add chat", "embed", "website", "script", "other site"],
    answer: `To install the MazinMind chat on another website, add this one line before the closing </body> tag:\n\n${installSnippet}\n\nThe script loads the hosted MazinMind chat, so the other site does not need React or a backend. Change data-site to the customer's tenant identifier. If the site uses a strict Content Security Policy, allow https://mazinmind.digital in script-src and frame-src. Do not add telephony credentials or API keys to the page.`,
    nextPrompts: ["How do I customize the site?", "What should I test after installing?"],
  },
  {
    id: "install-customization",
    keywords: ["customize", "site name", "branding", "color", "james corkery", "electrician"],
    answer: "Each customer gets an isolated tenant configuration: business name, industry, approved answers, links, service area, hours, escalation contacts, and prohibited topics. Never reuse one customer's facts for another customer. James Corkery should use data-site=\"james-corkery\" once its electrical knowledge pack is approved.",
    nextPrompts: ["What information do you need for a customer?", "How do I test the embed?"],
  },
  {
    id: "install-testing",
    keywords: ["test", "testing", "qa", "check", "verify", "after install"],
    answer: "After installation, test the widget on desktop and mobile: open/close behavior, keyboard focus, tenant-specific questions, install-support questions, links, responsive layout, and behavior when the host page uses a strict Content Security Policy. Confirm that no private keys or another customer's data appear in page source or browser storage.",
    nextPrompts: ["What does this customer chat know?", "I need help with an installation"],
  },
  {
    id: "privacy-and-data",
    keywords: ["privacy", "data", "secure", "security", "stored", "credentials", "password"],
    answer: "Do not place private provider credentials, customer passwords, or sensitive customer records in the browser widget. The current chat is a knowledge-guided website experience; it does not provide telephony or a secure customer-data backend. Each tenant's approved knowledge is isolated from the others.",
    nextPrompts: ["How do I install the chat?", "Talk to a human"],
  },
];

const mazinMindKnowledge: KnowledgeEntry[] = [
  { id: "pricing", keywords: ["pricing", "how much", "cost", "price", "rates", "quote", "budget"], answer: "Pricing depends on workflow complexity, integrations, and expected volume. We’ll help you scope a solution and provide a proposal rather than invent a price.", links: [{ label: "Explore services", href: "/services" }], nextPrompts: ["Request follow-up"] },
  { id: "business-hours", keywords: ["hours", "where are you", "location", "phone number", "email address", "office", "boston"], answer: "MazinMind Digital is based in Boston, Massachusetts. Our published business hours are Monday–Friday, 9 AM–6 PM Eastern. Email info@mazinmind.digital or call 617-453-8776.", links: [{ label: "Contact information", href: "/contact" }], nextPrompts: ["Request follow-up"] },
  { id: "cloud-devops", keywords: ["devops", "cloud", "ci/cd", "kubernetes", "infrastructure", "aws", "deployment"], answer: "MazinMind offers cloud engineering and DevOps consulting, including infrastructure, delivery pipelines, operational reliability and automation. A human can help scope your environment and requirements.", links: [{ label: "Cloud & DevOps", href: "/services/devops-cloud" }], nextPrompts: ["Request follow-up"] },
  { id: "lead-follow-up", keywords: ["lead follow-up", "follow up", "follow-up", "crm", "zoho", "leads", "pipeline"], answer: "We design workflows that capture and qualify leads, route inquiries into a CRM, and help teams follow up. SMS and booking depend on approved integrations; this website can send a human follow-up request.", links: [{ label: "Lead follow-up automation", href: "/lead-follow-up-automation" }], nextPrompts: ["Request follow-up"] },
  {
    id: "what-mazinmind-does",
    keywords: ["what do you do", "services", "help", "offer", "mazinmind"],
    answer: "MazinMind Digital helps small businesses capture missed opportunities, respond to leads faster, automate follow-up, and connect practical AI workflows to the tools they already use. We focus on scoped implementations with clear human handoffs.",
    links: [{ label: "Explore AI services", href: "/services" }, { label: "See AI receptionist", href: "/ai-receptionist" }],
    nextPrompts: ["How does the AI receptionist work?", "I want a revenue leak audit"],
  },
  {
    id: "ai-receptionist",
    keywords: ["ai receptionist", "receptionist", "missed call", "after hours", "answer calls"],
    answer: "The AI receptionist workflow is designed to capture routine inquiries, collect approved service details, qualify requests, and route exceptions to a human. The current website demo is simulated. The live website receptionist can accept a follow-up inquiry through Zoho CRM. Phone, SMS, and calendar actions are not enabled; telephony is intentionally out of scope for this launch.",
    links: [{ label: "View receptionist details", href: "/ai-receptionist" }, { label: "Boston service-business version", href: "/ai-receptionist-boston" }],
    nextPrompts: ["Request follow-up", "Can it book appointments?"],
  },
  {
    id: "appointment-booking",
    keywords: ["book appointment", "schedule", "calendar", "booking", "appointments"],
    answer: "Appointment requests can be designed around a real calendar, but they should not be presented as confirmed bookings until the calendar provider, availability rules, confirmation flow, and human escalation path are configured and tested. The current demo does not make live bookings.",
    nextPrompts: ["What does the demo do?", "How do I start a pilot?"],
  },
  {
    id: "revenue-audit",
    keywords: ["revenue leak", "audit", "missed opportunities", "assessment", "report"],
    answer: "The self-service Revenue Loss Assessment reviews missed inquiries, response time, follow-up, and repetitive work using transparent assumptions and deterministic calculations in your browser. It provides an opportunity scenario and prioritized next moves. Payments, secure storage, and automated report delivery are not part of the current version.",
    links: [{ label: "Free Revenue Leak Audit", href: "/revenue-loss-assessment/" }],
    nextPrompts: ["What information will the audit need?", "Can I request a free audit?"],
  },
  {
    id: "free-audit",
    keywords: ["free audit", "request audit", "automation audit", "lead audit"],
    answer: "You can request the current free AI automation audit. It asks for your name, email, company, and biggest bottleneck, then sends the inquiry into MazinMind's Zoho lead workflow. A team member follows up with questions and scheduling options.",
    links: [{ label: "Request a free audit", href: "/contact?interest=free-ai-automation-audit" }],
    nextPrompts: ["What happens after I submit?", "I need customer support"],
  },
  {
    id: "human-support",
    keywords: ["human", "support", "contact", "talk to someone", "help me", "question"],
    answer: "For a human response, send a project inquiry with your site URL, business name, the workflow you want, and the problem you are seeing. Please do not include passwords, private API keys, or sensitive customer records.",
    links: [{ label: "Contact MazinMind", href: "/contact?interest=chat-support" }],
    nextPrompts: ["How do I install the chat?", "What does the AI receptionist do?"],
  },
];

const jamesCorkeryKnowledge: KnowledgeEntry[] = [
  {
    id: "tenant-not-configured",
    keywords: ["service", "electric", "electrical", "job", "quote", "price", "hours", "area", "emergency"],
    answer: "The James Corkery Electrician knowledge pack has not been approved yet. I will not guess about electrical services, prices, service areas, hours, emergency response, licensing, or Massachusetts code. A customer-specific pack must be loaded before this tenant can answer those questions reliably.",
    nextPrompts: ["What information is needed?", "How do I install the chat?"],
  },
  {
    id: "electrical-code-boundary",
    keywords: ["massachusetts code", "electrical code", "code", "permit", "inspection", "legal"],
    answer: "This chat should not provide definitive Massachusetts electrical-code, permit, inspection, or safety advice from an unapproved knowledge pack. Code questions must be answered from current authoritative sources and reviewed by a qualified licensed professional.",
    nextPrompts: ["Talk to a human", "What information is needed?"],
  },
  {
    id: "tenant-setup",
    keywords: ["what information", "knowledge pack", "configure", "customer setup", "business facts"],
    answer: "For James Corkery, collect the approved business name, services, service area, hours, emergency policy, contact route, licensing details, warranty language, pricing boundaries, current Massachusetts-code references, and questions the assistant must refuse or escalate. Store that as a separate tenant pack; do not mix it with MazinMind's knowledge.",
    nextPrompts: ["How do I install the chat?", "What should I test after installing?"],
  },
];

const unconfiguredKnowledge: KnowledgeEntry[] = [
  {
    id: "tenant-not-configured",
    keywords: ["help", "service", "question", "information", "business"],
    answer: "This customer chat has not been configured with an approved knowledge pack yet, so I will not guess about the business, services, prices, policies, or safety questions. Please ask the site owner to provide the approved business information and escalation rules.",
    nextPrompts: ["How do I install the chat?", "What information is needed?"],
  },
];

const unconfiguredTenant: ChatTenant = {
  id: "unconfigured",
  displayName: "Customer Website",
  industry: "customer business",
  greeting: "Welcome. This website assistant is not configured with an approved customer knowledge pack yet. I won’t guess about the business or its services.",
  visitorPrompts: ["What information is needed?", "How do I install the chat?"],
  knowledge: unconfiguredKnowledge,
};

export const chatTenants: Record<string, ChatTenant> = {
  mazinmind: {
    id: "mazinmind",
    displayName: "MazinMind Digital",
    industry: "AI automation and consulting",
    greeting: "Hi! I’m MazinMind’s virtual receptionist. I can answer questions about our services, show you the Revenue Loss Assessment, or take an inquiry for our team to follow up. Please keep personal details out of chat; use Request follow-up to send them to us.",
    visitorPrompts: ["How does the AI receptionist work?", "I want a revenue leak audit", "Request follow-up"],
    knowledge: mazinMindKnowledge,
  },
  "james-corkery": {
    id: "james-corkery",
    displayName: "James Corkery Electrician",
    industry: "Electrical services",
    greeting: "Welcome. I’m the website assistant for James Corkery Electrician. I can help with approved service information once the customer knowledge pack is loaded. Until then, I won’t guess about electrical work, prices, emergencies, or Massachusetts code.",
    visitorPrompts: ["What information is needed?", "I have an electrical question", "How do I install the chat?"],
    knowledge: jamesCorkeryKnowledge,
  },
};

export const getTenant = (siteId?: string) => siteId ? chatTenants[siteId] || unconfiguredTenant : chatTenants.mazinmind;
export const installPrompts = ["How do I install the chat?", "What information is needed?", "What should I test after installing?"];

const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");

export function getChatReply(message: string, mode: ChatMode, siteId = "mazinmind"): ChatReply {
  const tenant = getTenant(siteId);
  const query = normalize(message);
  if (!query) return { answer: "Tell me what you want to accomplish and I’ll point you to the right next step." };

  const entries = mode === "install" ? [...commonInstallKnowledge, ...tenant.knowledge.filter((entry) => ["tenant-setup", "privacy-and-data"].includes(entry.id))] : tenant.knowledge;
  const ranked = entries.map((entry) => ({ entry, score: entry.keywords.reduce((score, keyword) => score + (query.includes(keyword) ? keyword.length : 0), 0) })).sort((a, b) => b.score - a.score);
  const match = ranked[0]?.score ? ranked[0].entry : mode === "install" ? commonInstallKnowledge[0] : tenant.knowledge[tenant.knowledge.length - 1];
  return { answer: match.answer, links: match.links, nextPrompts: match.nextPrompts };
}

// Model output is only a topic ID. All public answers remain in this reviewed knowledge pack.
export function getMazinMindReplyByTopic(topic: string): ChatReply | null {
  const entry = mazinMindKnowledge.find(item => item.id === topic);
  return entry ? { answer: entry.answer, links: entry.links, nextPrompts: entry.nextPrompts } : null;
}
