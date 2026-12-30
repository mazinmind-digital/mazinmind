import { Layout } from "@/components/layout/Layout";
import { Helmet } from "react-helmet-async";
import { ArrowRight, CheckCircle2, Home, MessageSquareText, PhoneCall, ShieldCheck } from "lucide-react";
import ScheduleButton from "@/components/ui/ScheduleButton";
import seo from "@/data/home-services-seo.json";
import { homeServicesContent as content } from "@/data/homeServicesContent";
import { Link } from "react-router-dom";
import { trackEvent } from "@/lib/analytics";

export default function HomeServicesAutomation() {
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
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">{content.eyebrow}</p>
            <h1 className="text-4xl font-display font-bold tracking-wider md:text-6xl">
              {content.headline}
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              {content.intro}
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/ai-receptionist-demo"
                onClick={() => trackEvent("landing_page_cta_click", { cta_text: "Explore the Demo" })}
                className="inline-flex h-14 items-center justify-center rounded-full bg-gradient-primary px-8 text-base font-bold text-primary-foreground"
              >
                Explore the Demo
              </Link>
              <Link
                to="/revenue-loss-assessment/"
                onClick={() => trackEvent("landing_page_cta_click", { cta_text: "Free Revenue Leak Audit" })}
                className="inline-flex h-14 items-center justify-center rounded-full border border-primary/40 px-8 text-base font-bold text-primary"
              >
                Free Revenue Leak Audit
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-primary/20 bg-secondary/20 p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-3 text-primary">
                <Home className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">{content.fitEyebrow}</p>
                <h2 className="text-2xl font-display font-bold">{content.fitHeading}</h2>
              </div>
            </div>
            <ul className="space-y-4 text-muted-foreground">
              {content.painPoints.map((item) => (
                <li key={item} className="flex gap-3">
                  <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mb-16 grid gap-6 md:grid-cols-3">
          <article className="rounded-2xl border border-border bg-card p-6">
            <PhoneCall className="mb-4 h-8 w-8 text-primary" />
            <h2 className="text-xl font-display font-bold">{content.captureHeading}</h2>
            <p className="mt-3 text-muted-foreground">
              {content.captureBody}
            </p>
          </article>
          <article className="rounded-2xl border border-border bg-card p-6">
            <MessageSquareText className="mb-4 h-8 w-8 text-primary" />
            <h2 className="text-xl font-display font-bold">{content.qualifyHeading}</h2>
            <p className="mt-3 text-muted-foreground">
              {content.qualifyBody}
            </p>
          </article>
          <article className="rounded-2xl border border-border bg-card p-6">
            <ShieldCheck className="mb-4 h-8 w-8 text-primary" />
            <h2 className="text-xl font-display font-bold">{content.controlHeading}</h2>
            <p className="mt-3 text-muted-foreground">
              {content.controlBody}
            </p>
          </article>
        </section>

        <section className="rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-accent/10 p-8 md:p-12">
          <h2 className="text-3xl font-display font-bold tracking-wider md:text-5xl">{content.flowHeading}</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {content.workflows.map((item) => (
              <div key={item} className="rounded-xl border border-border bg-background/50 p-4 text-sm font-medium text-foreground">
                {item}
              </div>
            ))}
          </div>
          <div className="mt-8 flex justify-center">
            <ScheduleButton
              analyticsEvent="generate_lead"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gradient-primary px-8 text-base font-bold text-primary-foreground"
            >
              Discuss My Project <ArrowRight className="h-4 w-4" />
            </ScheduleButton>
          </div>
        </section>
      </div>
    </Layout>
  );
}
