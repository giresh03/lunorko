import { Link } from "react-router-dom";
import { domains } from "@/lib/domains";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import DomainCard from "@/components/DomainCard";

const Domains3DSection = () => (
  <section className="py-20">
    <div className="container mx-auto px-4">
      <div className="mx-auto mb-12 max-w-2xl text-center scroll-reveal opacity-0 translate-y-6 transition-all duration-700 ease-out">
        <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          4 Domains · 5k+ Students
        </span>
        <h2 className="mt-4 font-serif text-3xl font-bold text-foreground md:text-4xl">
          Explore Every <span className="text-primary">Domain</span>
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          Pick a domain for curated resources, AI coding help, and a guided roadmap.
        </p>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {domains.map((domain) => (
          <DomainCard key={domain.id} domain={domain} />
        ))}
      </div>

      <div className="mt-12 text-center">
        <Button size="lg" asChild>
          <Link to="/domains">
            View All Domains <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  </section>
);

export default Domains3DSection;
