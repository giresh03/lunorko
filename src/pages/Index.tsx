import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, BookOpen, Code2, Zap, Users, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useScrollReveal, scrollRevealStyle } from "@/hooks/useScrollReveal";
import WhyLunorSection from "@/components/home/WhyLunorSection";
import Domains3DSection from "@/components/home/Domains3DSection";
import StatsSection from "@/components/home/StatsSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import AIPowerSection from "@/components/home/AIPowerSection";
import PricingPreviewSection from "@/components/home/PricingPreviewSection";
import ComparisonSection from "@/components/home/ComparisonSection";
import FAQSection from "@/components/home/FAQSection";
import HeroSection from "@/components/home/HeroSection";
import FeaturesSection from "@/components/home/FeaturesSection";
import VideoSection from "@/components/home/VideoSection";

const Index = () => {
  const pageRef = useScrollReveal();

  return (
    <div className="min-h-screen bg-background overflow-x-hidden" ref={pageRef}>
      <Navbar />

      {/* Hero – no parallax (has its own scroll-driven opacity) */}
      <HeroSection />

      {/* Features */}
        <section className="container mx-auto px-4 py-20">
          <div className="mb-12 text-center scroll-reveal opacity-0 translate-y-6 transition-all duration-700 ease-out">
            <h2 className="font-serif text-3xl font-bold text-foreground md:text-4xl">Everything You Need to <span className="text-primary">Excel</span></h2>
            <p className="mt-2 text-muted-foreground">Built for engineering students who want to go beyond the classroom</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Code2, title: "AI Code Assistant", desc: "Domain-specific AI that generates, debugs, and explains code in real-time." },
              { icon: BookOpen, title: "Curated Learning", desc: "Handpicked YouTube videos, Udemy courses, and reading materials for each domain." },
              { icon: Zap, title: "Guided Roadmaps", desc: "Step-by-step learning paths designed by industry professionals." },
              { icon: Shield, title: "4 Domains", desc: "Web Development, App Development, DSA & Competitive Programming, and UI/UX Design." },
              { icon: Users, title: "Community Driven", desc: "Learn alongside 5k+ students and share your projects." },
              { icon: Sparkles, title: "AI Debugging", desc: "Paste your code, get instant fixes and explanations from AI." },
            ].map((f, i) => (
              <div
                key={i}
                className="scroll-reveal opacity-0 translate-y-6 transition-all duration-700 ease-out"
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="flex gap-4 rounded-lg border border-border bg-card p-6 transition-all duration-300 hover:border-primary/30 hover:-translate-y-1 hover:shadow-lg group">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary/10 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{f.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

      {/* 3D Domains Showcase */}
        <Domains3DSection />

      {/* Why Lunor */}
        <WhyLunorSection />

      {/* Features Section */}
        <FeaturesSection />

      {/* Explainer Video */}
        <VideoSection />


      {/* Stats */}
        <StatsSection />

      {/* AI Power */}
        <AIPowerSection />

      {/* Comparison */}
        <ComparisonSection />

      {/* Testimonials */}
        <TestimonialsSection />

      {/* Pricing */}
        <PricingPreviewSection />

      {/* FAQ */}
        <FAQSection />

      {/* CTA */}
        <section className="container mx-auto px-4 py-20">
          <div className="scroll-reveal opacity-0 scale-95 transition-all duration-700 ease-out">
            <div className="relative overflow-hidden rounded-lg border border-primary/20 gradient-hero p-12 text-center">
              <h2 className="font-serif text-3xl font-bold text-foreground md:text-4xl">Ready to Level <span className="text-primary">Up?</span></h2>
              <p className="mt-3 text-muted-foreground">Start learning with AI-powered assistance across 4 domains</p>
              <Button size="lg" className="mt-6 hover-scale" asChild>
                <Link to="/domains">Get Started Free <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
          </div>
        </section>

      <Footer />

      <style>{`
        ${scrollRevealStyle}
        @keyframes hero-badge {
          0% { opacity: 0; transform: translateY(20px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-hero-badge { animation: hero-badge 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both; }
        @keyframes hero-title {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-hero-title { animation: hero-title 1s cubic-bezier(0.16, 1, 0.3, 1) 0.4s both; }
        @keyframes hero-subtitle {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-hero-subtitle { animation: hero-subtitle 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.7s both; }
        @keyframes hero-cta {
          0% { opacity: 0; transform: translateY(20px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-hero-cta { animation: hero-cta 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.9s both; }
      `}</style>
    </div>
  );
};

export default Index;
