import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, CircleDot, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ALL_COMPANIES, ALL_TOPICS, DIFFICULTIES, difficultyClass, problems, type Difficulty } from "@/content/practice";
import { usePracticeProgress } from "@/hooks/usePracticeProgress";
import { cn } from "@/lib/utils";

const ALL = "all";

const ProblemList = () => {
  const { data: progress = {} } = usePracticeProgress();
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty | typeof ALL>(ALL);
  const [topic, setTopic] = useState(ALL);
  const [company, setCompany] = useState(ALL);
  const [status, setStatus] = useState(ALL);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (difficulty !== ALL && p.difficulty !== difficulty) return false;
      if (topic !== ALL && !p.topics.includes(topic)) return false;
      if (company !== ALL && !p.companies.includes(company)) return false;
      const state = progress[p.id];
      if (status === "solved" && state !== "solved") return false;
      if (status === "unsolved" && state === "solved") return false;
      if (q && !`${p.title} ${p.topics.join(" ")} ${p.companies.join(" ")}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [search, difficulty, topic, company, status, progress]);

  const solvedCount = problems.filter((p) => progress[p.id] === "solved").length;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Solved</p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {solvedCount} <span className="text-base font-medium text-muted-foreground">/ {problems.length}</span>
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(solvedCount / problems.length) * 100}%` }} />
          </div>
        </div>
        {DIFFICULTIES.map((d) => {
          const total = problems.filter((p) => p.difficulty === d);
          const done = total.filter((p) => progress[p.id] === "solved").length;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(difficulty === d ? ALL : d)}
              aria-pressed={difficulty === d}
              className={cn(
                "rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/40",
                difficulty === d ? "border-primary ring-1 ring-primary/30" : "border-border",
              )}
            >
              <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold", difficultyClass[d])}>{d}</span>
              <p className="mt-2 text-sm text-muted-foreground">
                <span className="text-lg font-bold text-foreground">{done}</span> of {total.length} solved
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search problems, topics or companies"
            aria-label="Search problems"
            className="pl-9"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:flex">
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger className="lg:w-44" aria-label="Topic"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All topics</SelectItem>
              {ALL_TOPICS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={company} onValueChange={setCompany}>
            <SelectTrigger className="lg:w-44" aria-label="Company"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All companies</SelectItem>
              {ALL_COMPANIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="lg:w-36" aria-label="Status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Any status</SelectItem>
              <SelectItem value="solved">Solved</SelectItem>
              <SelectItem value="unsolved">Not solved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="hidden grid-cols-[3rem_minmax(0,1fr)_8rem_minmax(0,14rem)] gap-4 border-b border-border bg-muted/40 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:grid">
          <span>Status</span><span>Problem</span><span>Level</span><span>Companies</span>
        </div>
        {filtered.length === 0 ? (
          <p className="px-4 py-12 text-center text-sm text-muted-foreground">No problems match these filters.</p>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((p) => {
              const state = progress[p.id];
              return (
                <li key={p.id}>
                  <Link
                    to={`/practice/${p.id}`}
                    className="grid grid-cols-[2rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-4 py-3 transition-colors hover:bg-primary/5 md:grid-cols-[3rem_minmax(0,1fr)_8rem_minmax(0,14rem)]"
                  >
                    <span aria-label={state === "solved" ? "Solved" : state === "attempted" ? "Attempted" : "Not started"}>
                      {state === "solved" ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : state === "attempted" ? (
                        <CircleDot className="h-5 w-5 text-amber-500" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground/40" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-foreground">{p.number}. {p.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">{p.topics.join(" · ")}</span>
                    </span>
                    <span className="col-start-2 md:col-start-auto">
                      <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold", difficultyClass[p.difficulty])}>{p.difficulty}</span>
                    </span>
                    <span className="col-start-2 truncate text-xs text-muted-foreground md:col-start-auto">{p.companies.join(", ")}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Showing {filtered.length} of {problems.length} problems. Every problem can be solved in C, C++, Python or Java. Company tags are a study guide based on commonly reported interview topics.
      </p>
    </div>
  );
};

export default ProblemList;
