import { Link } from "react-router-dom";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = ["Pages and layout planned", "Sign-in and data set up", "Preview ready to share"];

export default function HeroSection() {
  return (
    <section className="gradient-hero border-b border-border">
      <div className="container mx-auto grid items-center gap-12 px-6 py-20 md:py-28 lg:grid-cols-2">
        <div className="flex max-w-xl flex-col items-start text-left">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background px-4 py-1.5 animate-hero-badge">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              AI Learning Platform
            </span>
          </div>

          <h1 className="font-serif text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground animate-hero-title md:text-5xl lg:text-6xl">
            Code Smarter with <span className="text-primary">Lunor.AI</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground animate-hero-subtitle md:text-lg">
            Your AI-powered coding companion. Learn with personalized guidance, intelligent code
            assistants, curated resources, and hands-on projects.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 animate-hero-cta">
            <Button size="lg" className="px-7 text-base" asChild>
              <Link to="/domains">
                Explore Domains <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="px-7 text-base" asChild>
              <Link to="/about">Learn More</Link>
            </Button>
          </div>

          <div className="mt-12 flex items-center gap-10 animate-hero-cta">
            {[
              { value: "4", label: "Domains" },
              { value: "5k+", label: "Students" },
              { value: "AI", label: "Powered" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl animate-hero-subtitle">
          <div className="flex items-center gap-2 border-b border-border pb-4">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            <span className="text-sm font-semibold text-foreground">Lunor Assistant</span>
          </div>
          <div className="mt-5 ml-auto w-fit max-w-[85%] rounded-xl bg-primary px-4 py-3 text-sm text-primary-foreground">
            Build a restaurant website with online table booking.
          </div>
          <div className="mt-4 max-w-[90%] rounded-xl bg-secondary px-4 py-4">
            <p className="text-sm font-medium text-foreground">Here is your website:</p>
            <ul className="mt-3 space-y-2">
              {steps.map((step) => (
                <li key={step} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10">
                    <Check className="h-3 w-3 text-primary" />
                  </span>
                  {step}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {["Home", "Menu", "Booking"].map((page) => (
              <div key={page} className="rounded-lg border border-border p-3">
                <div className="h-2 w-10 rounded bg-primary/70" />
                <div className="mt-2 h-1.5 w-full rounded bg-muted" />
                <div className="mt-1.5 h-1.5 w-2/3 rounded bg-muted" />
                <p className="mt-3 text-xs font-medium text-muted-foreground">{page}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
