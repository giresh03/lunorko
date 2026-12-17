import { Link } from "react-router-dom";
import { domains } from "@/lib/domains";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { useDashboard } from "@/hooks/useDashboard";

const DomainCard = ({ domain }: { domain: typeof domains[0] }) => {
  const Icon = domain.icon;
  const { user } = useAuth();
  const { progress } = useDashboard();
  
  const dp = progress.find((p) => p.domain_id === domain.id);
  const completedCount = dp?.completed_topics.length ?? 0;
  const totalTopics = domain.topics.length;
  const progressPct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;
  const hasProgress = user && completedCount > 0;

  return (
      <Link
        to={`/domain/${domain.id}`}
        className="group relative flex h-full min-h-[340px] flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
      >
        {/* Image with parallax + glassmorphism */}
        <div className="relative h-44 w-full overflow-hidden">
          <img
            src={domain.image}
            alt={domain.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          {/* Glassmorphism icon badge */}
          <div
            className="absolute top-3 left-3 flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background shadow-sm"
          >
            <Icon className="h-5 w-5 text-primary" />
          </div>

          {/* Glassmorphism topic count pill */}
          <div className="absolute top-3 right-3 rounded-full border border-border bg-background px-2.5 py-1 text-[10px] font-medium text-foreground shadow-sm">
            {domain.topics.length} topics
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col gap-3 p-5">
          <div>
            <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors duration-300">
              {domain.name}
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed line-clamp-2">{domain.description}</p>
          </div>
          <div className="mt-auto flex flex-wrap gap-1.5">
            {domain.topics.slice(0, 3).map((topic) => (
              <span
                key={topic}
                className="rounded-md bg-secondary px-2.5 py-1 text-xs text-secondary-foreground"
              >
                {topic}
              </span>
            ))}
            {domain.topics.length > 3 && (
              <span className="text-xs text-muted-foreground px-1 py-1">+{domain.topics.length - 3}</span>
            )}
          </div>
          {/* Progress indicator */}
          {hasProgress && (
            <div className="flex items-center gap-2">
              <Progress value={progressPct} className="h-1.5 flex-1" />
              <span className="text-[10px] font-semibold text-muted-foreground whitespace-nowrap">
                {progressPct === 100 ? (
                  <span className="flex items-center gap-0.5 text-primary"><CheckCircle2 className="h-3 w-3" /> Done</span>
                ) : (
                  `${progressPct}%`
                )}
              </span>
            </div>
          )}
          <div className="flex items-center gap-1 text-xs font-medium text-primary">
            {hasProgress ? "Continue" : "Explore"} <ArrowRight className="h-3 w-3" />
          </div>
        </div>
      </Link>
  );
};

export default DomainCard;
