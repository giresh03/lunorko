import { CheckCircle2 } from "lucide-react";
import { difficultyClass, type PracticeProblem } from "@/content/practice";
import { cn } from "@/lib/utils";

const Block = ({ label, text }: { label: string; text: string }) => (
  <div>
    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
    <pre className="overflow-x-auto whitespace-pre rounded-md border border-border bg-muted/40 p-3 font-mono text-[13px] leading-relaxed text-foreground">{text.replace(/\n$/, "") || " "}</pre>
  </div>
);

const StatementPanel = ({ problem, solved }: { problem: PracticeProblem; solved: boolean }) => (
  <article className="space-y-6 p-5">
    <header>
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold", difficultyClass[problem.difficulty])}>{problem.difficulty}</span>
        {solved && (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" /> Solved
          </span>
        )}
      </div>
      <h1 className="mt-3 text-2xl font-bold text-foreground">{problem.number}. {problem.title}</h1>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {problem.topics.map((t) => (
          <span key={t} className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{t}</span>
        ))}
      </div>
    </header>

    <p className="leading-relaxed text-foreground">{problem.statement}</p>

    <section className="grid gap-4">
      <div>
        <h2 className="mb-1 text-sm font-semibold text-foreground">Input</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{problem.inputFormat}</p>
      </div>
      <div>
        <h2 className="mb-1 text-sm font-semibold text-foreground">Output</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{problem.outputFormat}</p>
      </div>
    </section>

    {problem.samples.map((s, i) => (
      <section key={i} className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Example {i + 1}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Block label="Input" text={s.input} />
          <Block label="Output" text={s.output} />
        </div>
        {i === 0 && problem.note && <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Why: </span>{problem.note}</p>}
      </section>
    ))}

    <section>
      <h2 className="mb-2 text-sm font-semibold text-foreground">Limits</h2>
      <ul className="list-disc space-y-1 pl-5 font-mono text-[13px] text-muted-foreground">
        {problem.constraints.map((c) => <li key={c}>{c}</li>)}
      </ul>
    </section>

    <section>
      <h2 className="mb-2 text-sm font-semibold text-foreground">Company tags</h2>
      <div className="flex flex-wrap gap-1.5">
        {problem.companies.map((c) => (
          <span key={c} className="rounded-md border border-border px-2 py-0.5 text-xs text-muted-foreground">{c}</span>
        ))}
      </div>
    </section>
  </article>
);

export default StatementPanel;
