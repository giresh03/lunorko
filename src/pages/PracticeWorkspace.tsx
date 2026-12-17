import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2, Play, RotateCcw, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import EditorPaywall from "@/components/EditorPaywall";
import StatementPanel from "@/components/practice/StatementPanel";
import ResultsPanel from "@/components/practice/ResultsPanel";
import CoachPanel from "@/components/practice/CoachPanel";
import { describeFailure, fetchRunnerStatus, runCode, submitCode, type JudgeResponse } from "@/components/practice/practiceApi";
import { LANGUAGES, STARTER_CODE, getProblem, problems, type PracticeLanguage } from "@/content/practice";
import { useAuth } from "@/hooks/useAuth";
import { useCredits } from "@/hooks/useCredits";
import { useIsMobile } from "@/hooks/use-mobile";
import { usePracticeProgress } from "@/hooks/usePracticeProgress";
import { useSubscription } from "@/hooks/useSubscription";
import { useToast } from "@/hooks/use-toast";

const DOMAIN_ID = "dsa";
const LANG_KEY = "practice-language";
const draftKey = (problemId: string, language: string) => `practice-draft:${problemId}:${language}`;
const readStored = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const writeStored = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* storage unavailable */ } };

const PracticeWorkspace = () => {
  const { problemId } = useParams();
  const problem = getProblem(problemId);
  const { user, loading: authLoading } = useAuth();
  const { hasEditorAccessForDomain, loading: subscriptionLoading } = useSubscription();
  const { credits } = useCredits();
  const { data: progress = {} } = usePracticeProgress();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();

  const [language, setLanguage] = useState<PracticeLanguage>(() => {
    const stored = readStored(LANG_KEY);
    return LANGUAGES.some((l) => l.id === stored) ? (stored as PracticeLanguage) : "python";
  });
  const [code, setCode] = useState("");
  const codeRef = useRef("");
  const [customInput, setCustomInput] = useState("");
  const [bottomTab, setBottomTab] = useState("tests");
  const [response, setResponse] = useState<JudgeResponse | null>(null);
  const [lastMode, setLastMode] = useState<"run" | "submit" | null>(null);

  // Load the saved draft (or the starter) whenever the problem or language changes.
  useEffect(() => {
    if (!problem) return;
    const next = readStored(draftKey(problem.id, language)) ?? STARTER_CODE[language];
    setCode(next);
    codeRef.current = next;
  }, [problem, language]);

  useEffect(() => { setResponse(null); setLastMode(null); setCustomInput(""); setBottomTab("tests"); }, [problemId]);

  const onCodeChange = (value: string | undefined) => {
    const next = value ?? "";
    setCode(next);
    codeRef.current = next;
    if (problem) writeStored(draftKey(problem.id, language), next);
  };
  const getCode = useCallback(() => codeRef.current, []);

  const { data: runner } = useQuery({ queryKey: ["practice-runner-status", user?.id ?? null], queryFn: fetchRunnerStatus, enabled: !!user, staleTime: 60_000 });
  const runnerReady = runner?.configured === true;

  const onJudged = (mode: "run" | "submit") => (data: JudgeResponse) => {
    setResponse(data);
    setLastMode(mode);
    setBottomTab("results");
    if (mode === "submit") void queryClient.invalidateQueries({ queryKey: ["practice-progress"] });
  };
  const onFailed = (e: unknown) => toast({ title: "Could not run your code", description: e instanceof Error ? e.message : "Please try again.", variant: "destructive" });

  const runMutation = useMutation({
    mutationFn: () => runCode({ problemId: problem!.id, language, code: codeRef.current, customInputs: customInput.trim() ? [customInput] : [] }),
    onSuccess: onJudged("run"),
    onError: onFailed,
  });
  const submitMutation = useMutation({
    mutationFn: () => submitCode({ problemId: problem!.id, language, code: codeRef.current }),
    onSuccess: onJudged("submit"),
    onError: onFailed,
  });
  const judging = runMutation.isPending || submitMutation.isPending;
  const failureText = useMemo(() => describeFailure(response), [response]);

  if (!problem) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 text-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Problem not found</h1>
          <Button className="mt-4" asChild><Link to="/practice">Back to all problems</Link></Button>
        </div>
      </div>
    );
  }

  const trialLeft = credits?.planId === "free" ? credits.balance : 0;
  const hasAccess = hasEditorAccessForDomain(DOMAIN_ID) || trialLeft > 0;
  if (user && !authLoading && !subscriptionLoading && credits && !hasAccess) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-3xl px-4 py-10">
          <Button variant="ghost" size="sm" asChild><Link to="/practice"><ArrowLeft className="mr-1.5 h-4 w-4" /> All problems</Link></Button>
          <div className="mt-4 rounded-xl border border-border bg-card"><EditorPaywall domainId={DOMAIN_ID} domainName="DSA & Competitive" /></div>
        </div>
      </div>
    );
  }

  const index = problems.findIndex((p) => p.id === problem.id);
  const prev = problems[index - 1];
  const next = problems[index + 1];
  const lang = LANGUAGES.find((l) => l.id === language)!;
  const disabledReason = !user ? "Sign in to run your code." : !runnerReady ? "Running code will be switched on soon." : "";

  const changeLanguage = (value: string) => {
    setLanguage(value as PracticeLanguage);
    writeStored(LANG_KEY, value);
  };
  const resetCode = () => onCodeChange(STARTER_CODE[language]);

  const statement = <div className="h-full overflow-y-auto"><StatementPanel problem={problem} solved={progress[problem.id] === "solved"} /></div>;
  const coach = <CoachPanel problem={problem} language={language} getCode={getCode} failureText={failureText} signedIn={!!user} />;

  const leftPane = (
    <Tabs defaultValue="problem" className="flex h-full flex-col">
      <TabsList className="h-11 w-full justify-start rounded-none border-b border-border bg-transparent px-3">
        <TabsTrigger value="problem">Problem</TabsTrigger>
        <TabsTrigger value="coach"><Sparkles className="mr-1.5 h-3.5 w-3.5" /> AI helper</TabsTrigger>
      </TabsList>
      <TabsContent value="problem" className="mt-0 min-h-0 flex-1">{statement}</TabsContent>
      <TabsContent value="coach" className="mt-0 min-h-0 flex-1">{coach}</TabsContent>
    </Tabs>
  );

  const editorPane = (
    <div className="flex h-full flex-col">
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border px-3">
        <div className="flex items-center gap-2">
          <Select value={language} onValueChange={changeLanguage}>
            <SelectTrigger className="h-8 w-32" aria-label="Language"><SelectValue /></SelectTrigger>
            <SelectContent>{LANGUAGES.map((l) => <SelectItem key={l.id} value={l.id}>{l.label}</SelectItem>)}</SelectContent>
          </Select>
          <span className="hidden font-mono text-xs text-muted-foreground sm:inline">{lang.file}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={resetCode} className="h-8 text-muted-foreground"><RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset</Button>
      </div>
      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          theme="vs"
          path={`${problem.id}/${lang.file}`}
          language={lang.monaco}
          value={code}
          onChange={onCodeChange}
          loading={<Loader2 className="h-5 w-5 animate-spin text-primary" />}
          options={{ minimap: { enabled: false }, fontSize: 14, fontFamily: "'JetBrains Mono', monospace", scrollBeyondLastLine: false, automaticLayout: true, tabSize: 4, padding: { top: 12 } }}
        />
      </div>
    </div>
  );

  const bottomPane = (
    <Tabs value={bottomTab} onValueChange={setBottomTab} className="flex h-full flex-col">
      <TabsList className="h-10 w-full shrink-0 justify-start rounded-none border-b border-border bg-transparent px-3">
        <TabsTrigger value="tests">Test cases</TabsTrigger>
        <TabsTrigger value="custom">Custom input</TabsTrigger>
        <TabsTrigger value="results">Results</TabsTrigger>
      </TabsList>
      <TabsContent value="tests" className="mt-0 min-h-0 flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          {problem.samples.map((s, i) => (
            <div key={i} className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Example {i + 1} input</p>
                <pre className="overflow-x-auto rounded-md bg-muted/40 p-2.5 font-mono text-xs">{s.input.replace(/\n$/, "")}</pre>
              </div>
              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Expected output</p>
                <pre className="overflow-x-auto rounded-md bg-muted/40 p-2.5 font-mono text-xs">{s.output.replace(/\n$/, "")}</pre>
              </div>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">Run checks these examples. Submit also checks hidden tests and saves your result.</p>
        </div>
      </TabsContent>
      <TabsContent value="custom" className="mt-0 min-h-0 flex-1 overflow-y-auto p-4">
        <label htmlFor="custom-input" className="mb-1.5 block text-sm font-medium text-foreground">Your own input</label>
        <Textarea
          id="custom-input"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          placeholder={problem.samples[0].input}
          maxLength={5000}
          rows={5}
          className="font-mono text-xs"
        />
        <p className="mt-2 text-xs text-muted-foreground">When filled in, Run also runs your code with this input and shows what it prints.</p>
      </TabsContent>
      <TabsContent value="results" className="mt-0 min-h-0 flex-1 overflow-y-auto">
        <ResultsPanel response={response} loading={judging} mode={submitMutation.isPending ? "submit" : runMutation.isPending ? "run" : lastMode} />
      </TabsContent>
    </Tabs>
  );

  return (
    <div className="flex h-[100dvh] flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border px-3">
        <div className="flex min-w-0 items-center gap-1">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/practice"><ArrowLeft className="h-4 w-4 sm:mr-1.5" /><span className="hidden sm:inline">All problems</span></Link>
          </Button>
          <div className="flex items-center">
            {prev ? (
              <Button variant="ghost" size="icon" className="h-8 w-8" asChild><Link to={`/practice/${prev.id}`} aria-label="Previous problem"><ChevronLeft className="h-4 w-4" /></Link></Button>
            ) : <Button variant="ghost" size="icon" className="h-8 w-8" disabled aria-label="Previous problem"><ChevronLeft className="h-4 w-4" /></Button>}
            {next ? (
              <Button variant="ghost" size="icon" className="h-8 w-8" asChild><Link to={`/practice/${next.id}`} aria-label="Next problem"><ChevronRight className="h-4 w-4" /></Link></Button>
            ) : <Button variant="ghost" size="icon" className="h-8 w-8" disabled aria-label="Next problem"><ChevronRight className="h-4 w-4" /></Button>}
          </div>
          <span className="hidden truncate text-sm font-semibold text-foreground md:inline">{problem.number}. {problem.title}</span>
        </div>
        <div className="flex items-center gap-2">
          {disabledReason && (
            user
              ? <span className="hidden text-xs text-muted-foreground lg:inline" data-testid="run-disabled-note">{disabledReason}</span>
              : <Button variant="link" size="sm" asChild><Link to="/auth">Sign in to run</Link></Button>
          )}
          <Button variant="outline" size="sm" disabled={!!disabledReason || judging} title={disabledReason || undefined} onClick={() => { setBottomTab("results"); runMutation.mutate(); }}>
            {runMutation.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Play className="mr-1.5 h-4 w-4" />} Run
          </Button>
          <Button size="sm" disabled={!!disabledReason || judging} title={disabledReason || undefined} onClick={() => { setBottomTab("results"); submitMutation.mutate(); }}>
            {submitMutation.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Send className="mr-1.5 h-4 w-4" />} Submit
          </Button>
        </div>
      </header>

      {user && runner && !runnerReady && (
        <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-800" role="status">
          Running code is not switched on yet. You can read the problem, write your solution and use the AI helper in the meantime.
        </p>
      )}

      <div className="min-h-0 flex-1">
        {isMobile ? (
          <Tabs defaultValue="problem" className="flex h-full flex-col">
            <TabsList className="h-11 w-full shrink-0 rounded-none border-b border-border bg-transparent">
              <TabsTrigger value="problem" className="flex-1">Problem</TabsTrigger>
              <TabsTrigger value="code" className="flex-1">Code</TabsTrigger>
              <TabsTrigger value="coach" className="flex-1">AI helper</TabsTrigger>
            </TabsList>
            <TabsContent value="problem" className="mt-0 min-h-0 flex-1">{statement}</TabsContent>
            <TabsContent value="code" className="mt-0 min-h-0 flex-1">
              <div className="flex h-full flex-col">
                <div className="min-h-0 flex-[3]">{editorPane}</div>
                <div className="min-h-0 flex-[2] border-t border-border">{bottomPane}</div>
              </div>
            </TabsContent>
            <TabsContent value="coach" className="mt-0 min-h-0 flex-1">{coach}</TabsContent>
          </Tabs>
        ) : (
          <ResizablePanelGroup direction="horizontal">
            <ResizablePanel defaultSize={42} minSize={25}>{leftPane}</ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={58} minSize={30}>
              <ResizablePanelGroup direction="vertical">
                <ResizablePanel defaultSize={62} minSize={20}>{editorPane}</ResizablePanel>
                <ResizableHandle withHandle />
                <ResizablePanel defaultSize={38} minSize={15}>{bottomPane}</ResizablePanel>
              </ResizablePanelGroup>
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>
    </div>
  );
};

export default PracticeWorkspace;
