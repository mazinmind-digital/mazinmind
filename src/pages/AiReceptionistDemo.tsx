import { FormEvent, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Bot, CheckCircle2, ClipboardCheck, Headphones, PhoneCall, ShieldCheck, UserRound } from "lucide-react";
import { Layout } from "@/components/layout/Layout";

type Intent = "estimate" | "urgent" | "services";

const scenarios: { id: Intent; title: string; customerMessage: string; assistantMessage: string; urgency: string }[] = [
  {
    id: "estimate",
    title: "Request an estimate",
    customerMessage: "I'd like an estimate for a project.",
    assistantMessage: "I can help collect the details for an estimate request. What kind of work are you looking for?",
    urgency: "Standard inquiry",
  },
  {
    id: "urgent",
    title: "Urgent service request",
    customerMessage: "I need help with an urgent issue.",
    assistantMessage: "I’ll capture the essentials for a human follow-up. If there is an immediate danger, the caller should use the appropriate emergency service first.",
    urgency: "Human review recommended",
  },
  {
    id: "services",
    title: "Ask about services",
    customerMessage: "Do you offer the service I need?",
    assistantMessage: "A production assistant uses the business’s approved service list. This demo shows how it clarifies the request and prepares a handoff when an answer needs a person.",
    urgency: "Routine inquiry",
  },
];

export default function AiReceptionistDemo() {
  const [intent, setIntent] = useState<Intent | null>(null);
  const [name, setName] = useState("");
  const [callback, setCallback] = useState("");
  const [details, setDetails] = useState("");
  const [complete, setComplete] = useState(false);
  const activeScenario = scenarios.find((scenario) => scenario.id === intent);

  const transcript = useMemo(() => {
    if (!activeScenario) return [];
    return [
      { speaker: "Caller", text: activeScenario.customerMessage, caller: true },
      { speaker: "MazinMind assistant", text: activeScenario.assistantMessage, caller: false },
      ...(complete ? [
        { speaker: "Caller", text: `My name is ${name || "the caller"}. ${details || "I shared the details of my request."}`, caller: true },
        { speaker: "MazinMind assistant", text: "Thanks. I created a structured handoff for the team. A production workflow would now follow the business’s approved routing and follow-up rules.", caller: false },
      ] : []),
    ];
  }, [activeScenario, complete, details, name]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!intent || !name.trim() || !details.trim()) return;
    setComplete(true);
  };

  const reset = () => {
    setIntent(null);
    setName("");
    setCallback("");
    setDetails("");
    setComplete(false);
  };

  return (
    <Layout>
      <Helmet>
        <title>AI Receptionist Demo | MazinMind Digital</title>
        <meta name="description" content="Try MazinMind Digital's interactive AI receptionist demo and see how an approved intake workflow captures, qualifies, and routes a customer inquiry." />
        <link rel="canonical" href="https://mazinmind.digital/ai-receptionist-demo" />
        <meta property="og:title" content="AI Receptionist Demo | MazinMind Digital" />
        <meta property="og:description" content="Try a self-service AI receptionist intake demo for a customer inquiry." />
        <meta property="og:image" content="https://mazinmind.digital/images/blog/lead-automation-graffiti.webp" />
      </Helmet>

      <section className="relative overflow-hidden px-4 py-12 sm:py-16">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.18),transparent_34%),radial-gradient(circle_at_bottom_left,hsl(var(--accent)/0.14),transparent_30%)]" />
        <div className="relative mx-auto max-w-6xl">
          <Link to="/ai-receptionist" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"><ArrowLeft size={16} /> AI receptionist overview</Link>
          <div className="mt-6 grid gap-8 lg:grid-cols-[0.82fr_1.18fr]">
            <aside className="rounded-3xl border border-primary/25 bg-card/90 p-6 shadow-card sm:p-8">
              <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 text-primary"><Headphones size={23} /></span><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Self-service demo</p><h1 className="text-3xl font-display font-bold tracking-wide">Try the intake flow</h1></div></div>
              <p className="mt-5 text-muted-foreground">Choose a caller scenario, provide sample details, and see the structured handoff a business can review.</p>
              <Link to="/chat?mode=visitor&site=mazinmind" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">Open the live website receptionist <ArrowRight size={16} /></Link>
              <div className="mt-7 space-y-3">
                {scenarios.map((scenario) => <button key={scenario.id} type="button" onClick={() => { setIntent(scenario.id); setComplete(false); }} className={`w-full rounded-2xl border p-4 text-left transition ${intent === scenario.id ? "border-primary bg-primary/10" : "border-border bg-background/60 hover:border-primary/50"}`}>
                  <span className="block font-semibold">{scenario.title}</span><span className="mt-1 block text-sm text-muted-foreground">{scenario.urgency}</span>
                </button>)}
              </div>
              <div className="mt-8 rounded-2xl border border-border bg-background/50 p-4 text-sm text-muted-foreground"><div className="flex items-center gap-2 font-semibold text-foreground"><ShieldCheck size={17} className="text-primary" /> Demo boundaries</div><p className="mt-2">This browser demo does not place calls, send texts, book appointments, or retain the information entered here.</p></div>
              <Link to="/revenue-loss-assessment" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">See the Revenue Loss Assessment <ArrowRight size={16} /></Link>
            </aside>

            <div className="rounded-3xl border border-border bg-background/70 p-4 shadow-elevated sm:p-6">
              <div className="flex items-center justify-between border-b border-border pb-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground"><Bot size={20} /></span><div><p className="font-bold">MazinMind receptionist</p><p className="text-xs text-muted-foreground">Interactive workflow simulation</p></div></div><span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">DEMO</span></div>
              {!intent ? <div className="grid min-h-[30rem] place-items-center px-6 text-center"><div><PhoneCall className="mx-auto h-12 w-12 text-primary" /><h2 className="mt-5 text-3xl font-display font-bold tracking-wide">Pick a caller scenario</h2><p className="mx-auto mt-3 max-w-md text-muted-foreground">The demo will show how the intake flow turns a vague conversation into a clear human handoff.</p></div></div> : <>
                <div className="space-y-4 py-6" aria-live="polite">{transcript.map((message, index) => <div key={`${message.speaker}-${index}`} className={`flex gap-3 ${message.caller ? "justify-end" : "justify-start"}`}><div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.caller ? "order-1 bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}><p className={`mb-1 text-xs font-bold ${message.caller ? "text-primary-foreground/75" : "text-primary"}`}>{message.speaker}</p>{message.text}</div>{message.caller ? <UserRound className="mt-2 h-5 w-5 text-muted-foreground" /> : <Bot className="mt-2 h-5 w-5 text-primary" />}</div>)}</div>
                {!complete ? <form onSubmit={submit} className="border-t border-border pt-5"><h2 className="text-xl font-bold">Complete the sample handoff</h2><p className="mt-1 text-sm text-muted-foreground">Use sample information. Nothing is submitted from this demo.</p><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Caller name<input value={name} onChange={(event) => setName(event.target.value)} required className="mt-2 w-full rounded-xl border border-border bg-card px-3 py-2.5 font-normal" placeholder="Sample customer" /></label><label className="text-sm font-semibold">Best callback number<input value={callback} onChange={(event) => setCallback(event.target.value)} className="mt-2 w-full rounded-xl border border-border bg-card px-3 py-2.5 font-normal" placeholder="(555) 010-1234" /></label></div><label className="mt-4 block text-sm font-semibold">What does the caller need?<textarea value={details} onChange={(event) => setDetails(event.target.value)} required className="mt-2 min-h-28 w-full rounded-xl border border-border bg-card px-3 py-2.5 font-normal" placeholder="Describe the request, timing, and any details a team member needs." /></label><button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-5 py-3 font-bold text-primary-foreground">Create the handoff <ArrowRight size={17} /></button></form> : <div className="border-t border-border pt-5"><div className="rounded-2xl border border-primary/30 bg-primary/10 p-5"><div className="flex items-center gap-2 font-bold text-primary"><ClipboardCheck size={20} /> Structured handoff ready</div><dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-muted-foreground">Intent</dt><dd className="font-semibold">{activeScenario?.title}</dd></div><div><dt className="text-muted-foreground">Priority</dt><dd className="font-semibold">{activeScenario?.urgency}</dd></div><div><dt className="text-muted-foreground">Callback</dt><dd className="font-semibold">{callback || "Not provided"}</dd></div><div><dt className="text-muted-foreground">Routing</dt><dd className="font-semibold">Human follow-up queue</dd></div></dl></div><div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={reset} className="rounded-xl border border-border px-4 py-2.5 font-semibold hover:border-primary/50">Try another scenario</button><Link to="/contact?interest=ai-receptionist" className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-4 py-2.5 font-bold text-primary-foreground">Discuss a real workflow <ArrowRight size={16} /></Link></div></div>}
              </>}
            </div>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">{["Approved answers", "Structured qualification", "Clear human escalation"].map((item) => <div key={item} className="flex items-center gap-3 rounded-2xl border border-border bg-card/60 p-4"><CheckCircle2 size={20} className="text-primary" /><span className="font-semibold">{item}</span></div>)}</div>
        </div>
      </section>
    </Layout>
  );
}
