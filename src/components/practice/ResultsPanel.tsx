import { CheckCircle2, EyeOff, Loader2, XCircle } from "lucide-react";
import { STATUS_LABEL, type JudgeResponse } from "./practiceApi";
import { cn } from "@/lib/utils";

const Mono = ({ label, text, tone }: { label: string; text: string; tone?: "error" }) => (
  <div className="min-w-0">
    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
    <pre className={cn(
      "max-h-40 overflow-auto whitespace-pre rounded-md border p-2.5 font-mono text-xs leading-relaxed",
      tone === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-border bg-muted/40 text-foreground",
    )}>{text.replace(/\n$/, "") || "(empty)"}</pre>
  </div>
);

interface Props {
  response: JudgeResponse | null;
  loading: boolean;
  mode: "run" | "submit" | null;
}

const ResultsPanel = ({ response, loading, mode }: Props) => {
  if (loading) {
    return (
      <div className="flex h-full items-center justify-center gap-2 p-6 text-sm text-muted-foreground" role="status">
        <Loader2 className="h-4 w-4 animate-spin text-primary" /> {mode === "submit" ? "Checking against all tests…" : "Running your code…"}
      </div>
    );
  }
  if (!response) {
    return <p className="p-6 text-center text-sm text-muted-foreground">Run your code to see the results here.</p>;
  }
  const ok = response.verdict === "accepted" || response.verdict === "passed";
  let hiddenIndex = 0;
  return (
    <div className="space-y-4 p-4">
      <div className={cn("flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2.5", ok ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50")}>
        {ok ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <XCircle className="h-5 w-5 text-rose-600" />}
        <span className={cn("font-semibold", ok ? "text-emerald-800" : "text-rose-800")} data-testid="verdict">
          {mode === "submit" && ok ? "Accepted" : ok ? "All tests passed" : STATUS_LABEL[response.verdict]}
        </span>
        {response.total !== undefined && (
          <span className="text-sm text-muted-foreground">{response.passed} of {response.total} tests passed</span>
        )}
      </div>
      {response.results.map((r, i) => {
        const passed = r.status === "passed";
        const title = r.kind === "sample" ? `Example ${i + 1}` : r.kind === "custom" ? "Your input" : `Hidden test ${++hiddenIndex}`;
        return (
          <div key={i} className="rounded-lg border border-border">
            <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
              <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                {r.kind === "hidden" && <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />} {title}
              </span>
              <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", passed ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")}>
                {r.kind === "custom" && passed ? "Ran" : STATUS_LABEL[r.status]}
              </span>
            </div>
            {(r.input !== undefined || r.error) && (
              <div className="grid gap-3 p-3 md:grid-cols-3">
                {r.input !== undefined && <Mono label="Input" text={r.input} />}
                {r.expected !== undefined && <Mono label="Expected" text={r.expected} />}
                {r.output !== undefined && <Mono label="Your output" text={r.output} />}
                {r.error && <div className="md:col-span-3"><Mono label="Message" text={r.error} tone="error" /></div>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ResultsPanel;
