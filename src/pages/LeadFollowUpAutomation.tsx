import { Layout } from "@/components/layout/Layout";
import { Helmet } from "react-helmet-async";
import { trackEvent } from "@/lib/analytics";
import seo from "@/data/lead-follow-up-seo.json";
import { ArrowRight, CheckCircle2, MessageSquareText, Workflow } from "lucide-react";
import { Link } from "react-router-dom";

const steps = [
  "Capture inquiries through approved, connected channels",
  "Send approved acknowledgments or create callback tasks",
  "Follow up where permission allows, with opt-out handling",
  "Assign a human owner for next steps and exceptions",
];

const problems = [
  "Leads disappear because no one replies fast enough",
  "Calls and forms are missed during busy periods",
  "Your team forgets to send the right follow-up at the right time",
];

export default function LeadFollowUpAutomation() {
  return (
    <Layout breadcrumbCanonical={seo.canonical}>
      <Helmet>
        <title>{seo.title}</title>
        <link rel="canonical" href={seo.canonical} />
        {seo.meta.map(({ attribute, key, content }) =>
          attribute === "property"
            ? <meta key={key} property={key} content={content} />
            : <meta key={key} name={key} content={content} />
        )}
      </Helmet>

      <div className="mx-auto max-w-6xl px-4 py-20">
        <section className="mb-16 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              Lead follow-up automation
            </p>
            <h1 className="text-4xl font-display font-bold tracking-wider md:text-6xl">
              Build a Better Lead Follow-Up Workflow.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              MazinMind designs lead follow-up workflows for small businesses. Start by estimating where slow replies and missed handoffs might cost opportunities. Live CRM, email, SMS and phone integrations require configuration and testing; response times and conversions vary.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/revenue-loss-assessment/"
                onClick={() => trackEvent("landing_page_cta_click", { cta_text: "Free Revenue Leak Audit" })}
                className="inline-flex h-14 items-center justify-center rounded-full bg-gradient-primary px-8 text-base font-bold text-primary-foreground"
              >
                Free Revenue Leak Audit
              </Link>
              <Link
                to="/contact"
                className="inline-flex h-14 items-center justify-center rounded-full border border-primary/40 px-8 text-base font-bold text-primary"
              >
                Talk to MazinMind
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-primary/20 bg-secondary/20 p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-3 text-primary">
                <MessageSquareText className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Flow</p>
                <h2 className="text-2xl font-display font-bold">Lead response workflow</h2>
              </div>
            </div>
            <ul className="space-y-4">
              {steps.map((step) => (
                <li key={step} className="flex gap-3 text-muted-foreground">
                  <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-primary" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mb-16 grid gap-6 md:grid-cols-3">
          {problems.map((problem) => (
            <article key={problem} className="rounded-2xl border border-border bg-card p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-warning">Problem</p>
              <h3 className="mt-4 text-xl font-display font-bold text-foreground">{problem}</h3>
            </article>
          ))}
        </section>

        <section className="rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-accent/10 p-8 md:p-12">
          <div className="mb-8 max-w-3xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-accent">
              Workflow design
            </p>
            <h2 className="text-3xl font-display font-bold tracking-wider md:text-5xl">
              Simple systems that keep the pipeline moving.
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-background/60 p-6">
              <Workflow className="mb-4 h-8 w-8 text-primary" />
              <h3 className="text-2xl font-display font-bold">Automation built around your sales cycle</h3>
              <p className="mt-3 text-muted-foreground">
                We map inquiry, qualification, callback ownership and appointment requests so your team can monitor handoffs and review exceptions.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background/60 p-6">
              <CheckCircle2 className="mb-4 h-8 w-8 text-primary" />
              <h3 className="text-2xl font-display font-bold">Reduce repetitive follow-up work</h3>
              <p className="mt-3 text-muted-foreground">
                With tested integrations and appropriate consent, approved reminders and scheduling prompts can reduce manual work. Your team reviews sensitive or uncertain requests.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-16 text-center">
          <h2 className="text-3xl font-display font-bold tracking-wider md:text-5xl">
            Find Where Slow Follow-Up May Cost You
          </h2>
          <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
            The free audit estimates potential revenue leakage using your inputs. It is a starting point for discussion, not a guarantee of recovered revenue.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              to="/revenue-loss-assessment/"
              onClick={() => trackEvent("request_audit", { cta_text: "Free Revenue Leak Audit" })}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gradient-primary px-8 text-base font-bold text-primary-foreground"
            >
              Free Revenue Leak Audit <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </Layout>
  );
}
