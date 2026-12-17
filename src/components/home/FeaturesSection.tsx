import React from "react";
import { cn } from "@/lib/utils";
import { Laptop, Smartphone, Tablet } from "lucide-react";
import { domains } from "@/lib/domains";

import platformDemoVideo from "@/assets/sections/platform-demo.mp4";

/* ───── Main Section ───── */
const FeaturesSection = () => {
  const features = [
    {
      title: "AI Code Assistant for Every Domain",
      description:
        "Get real-time code generation, debugging, and explanations powered by domain-specific AI models across 4 learning domains.",
      skeleton: <SkeletonOne />,
      className: "col-span-1 lg:col-span-4 border-b lg:border-r border-border",
    },
    {
      title: "4 Specialized Domains",
      description:
        "From Web Development to UI/UX Design, each domain comes with curated resources, structured roadmaps, and hands-on projects.",
      skeleton: <SkeletonTwo />,
      className: "border-b col-span-1 lg:col-span-2 border-border",
    },
    {
      title: "Watch & Learn with Video Hub",
      description:
        "Curated video tutorials from top educators — organized by domain and skill level for structured, visual learning.",
      skeleton: <SkeletonThree />,
      className: "col-span-1 lg:col-span-3 lg:border-r border-border",
    },
    {
      title: "Learn from Anywhere",
      description:
        "Access Lunor.AI from any device, anywhere in the world. Your learning progress syncs seamlessly across all platforms.",
      skeleton: <SkeletonFour />,
      className: "col-span-1 lg:col-span-3 border-b lg:border-none",
    },
  ];

  return (
    <section className="relative py-20 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16 scroll-reveal opacity-0 translate-y-6 transition-all duration-700 ease-out">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold tracking-wider uppercase text-primary">
            Platform Features
          </span>
          <h2 className="font-serif text-3xl font-bold text-foreground md:text-4xl lg:text-5xl mt-4">
            Everything You Need to{" "}
            <span className="text-primary">Excel</span>
          </h2>
          <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
            From AI code assistants to curated learning paths, Lunor.AI has everything
            an engineering student needs to become job-ready.
          </p>
        </div>

        {/* Features Grid */}
        <div className="relative scroll-reveal opacity-0 translate-y-6 transition-all duration-700 ease-out">
          <div className="grid grid-cols-1 lg:grid-cols-6 rounded-xl border border-border bg-card overflow-hidden">
            {features.map((feature) => (
              <FeatureCard key={feature.title} className={feature.className}>
                <FeatureTitle>{feature.title}</FeatureTitle>
                <FeatureDescription>{feature.description}</FeatureDescription>
                <div className="h-full w-full mt-4">{feature.skeleton}</div>
              </FeatureCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;

/* ───── Sub-components ───── */

const FeatureCard = ({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) => (
  <div className={cn("p-4 sm:p-8 relative overflow-hidden", className)}>
    {children}
  </div>
);

const FeatureTitle = ({ children }: { children?: React.ReactNode }) => (
  <p className="max-w-5xl mx-auto text-left tracking-tight text-foreground text-xl md:text-2xl md:leading-snug font-semibold">
    {children}
  </p>
);

const FeatureDescription = ({ children }: { children?: React.ReactNode }) => (
  <p className="text-sm md:text-base max-w-4xl text-left mx-auto text-muted-foreground font-normal my-2">
    {children}
  </p>
);

/* ───── Skeleton One: Code Editor Preview ───── */
const SkeletonOne = () => (
  <div className="relative flex py-8 px-2 gap-10 h-full">
    <div className="w-full mx-auto bg-card shadow-lg group h-full rounded-lg overflow-hidden border border-border">
      <div className="flex items-center gap-2 p-3 border-b border-border bg-secondary/30">
        <div className="flex gap-1.5">
          <div className="h-3 w-3 rounded-full bg-destructive/60" />
          <div className="h-3 w-3 rounded-full bg-muted-foreground/40" />
          <div className="h-3 w-3 rounded-full bg-primary/60" />
        </div>
        <span className="text-xs text-muted-foreground font-mono ml-2">assistant.py</span>
      </div>
      <div className="p-4 font-mono text-xs md:text-sm leading-relaxed space-y-1">
        <div><span className="text-primary">from</span> <span className="text-foreground">lunor</span> <span className="text-primary">import</span> CodeAssistant</div>
        <div />
        <div><span className="text-foreground">assistant</span> = CodeAssistant(<span className="text-accent-foreground">"web-dev"</span>)</div>
        <div><span className="text-foreground">result</span> = assistant.generate(</div>
        <div className="pl-4"><span className="text-accent-foreground">"Build a REST API with auth"</span></div>
        <div>)</div>
        <div />
        <div><span className="text-primary">print</span>(result.code)</div>
        <div className="text-muted-foreground"># → Express.js server with JWT auth</div>
        <div className="text-muted-foreground"># → MongoDB connection setup</div>
        <div className="text-muted-foreground"># → Protected route middleware</div>
      </div>
    </div>
    <div className="absolute bottom-0 z-40 inset-x-0 h-60 bg-gradient-to-t from-card to-transparent w-full pointer-events-none" />
  </div>
);

/* ───── Skeleton Two: Domain Images ───── */
const SkeletonTwo = () => (
  <div className="grid grid-cols-2 gap-3 py-6">
    {domains.map((domain) => (
      <div key={domain.id} className="overflow-hidden rounded-lg border border-border">
        <img src={domain.image} alt={domain.name} loading="lazy" className="h-24 w-full object-cover md:h-28" />
        <p className="px-2 py-1.5 text-xs font-medium text-foreground">{domain.name}</p>
      </div>
    ))}
  </div>
);

/* ───── Skeleton Three: Video Preview ───── */
const SkeletonThree = () => (
  <div className="relative group/video h-full min-h-[200px] flex items-center justify-center">
    <div className="w-full mx-auto rounded-lg overflow-hidden relative shadow-lg border border-border">
      <video
        src={platformDemoVideo}
        className="w-full aspect-video object-cover"
        muted
        loop
        playsInline
        preload="none"
        onMouseEnter={(e) => void e.currentTarget.play().catch(() => {})}
        onMouseLeave={(e) => e.currentTarget.pause()}
      />
      <div className="absolute inset-0 flex items-center justify-center bg-foreground/10 group-hover/video:bg-foreground/5 transition-colors">
        <div className="h-14 w-14 rounded-full bg-primary/90 flex items-center justify-center shadow-lg">
          <svg className="h-6 w-6 text-primary-foreground ml-0.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
      </div>
    </div>
  </div>
);

/* ───── Skeleton Four: Devices ───── */
const SkeletonFour = () => (
  <div className="grid grid-cols-3 gap-3 py-8">
    {[
      { icon: Laptop, label: "Laptop" },
      { icon: Tablet, label: "Tablet" },
      { icon: Smartphone, label: "Phone" },
    ].map(({ icon: Icon, label }) => (
      <div key={label} className="flex flex-col items-center gap-3 rounded-lg border border-border bg-secondary/50 py-8">
        <Icon className="h-8 w-8 text-primary" />
        <span className="text-sm font-medium text-foreground">{label}</span>
      </div>
    ))}
  </div>
);
