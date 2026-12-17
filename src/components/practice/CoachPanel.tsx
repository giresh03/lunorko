import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Bug, Lightbulb, Loader2, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { PracticeLanguage, PracticeProblem } from "@/content/practice";
import { callFunction } from "./practiceApi";

interface Message { role: "user" | "assistant"; content: string }

interface Props {
  problem: PracticeProblem;
  language: PracticeLanguage;
  getCode: () => string;
  failureText: string;
  signedIn: boolean;
}

const CoachPanel = ({ problem, language, getCode, failureText, signedIn }: Props) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [hintLevel, setHintLevel] = useState(1);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMessages([]); setHintLevel(1); setError(""); }, [problem.id]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [messages, busy]);

  const ask = async (mode: "hint" | "explain" | "chat", shown: string, message = "") => {
    if (busy) return;
    setBusy(true);
    setError("");
    const history = messages.slice(-8);
    setMessages((m) => [...m, { role: "user", content: shown }]);
    try {
      const { reply } = await callFunction<{ reply: string }>("practice-coach", {
        mode,
        language,
        code: getCode(),
        hintLevel,
        errorText: mode === "explain" ? failureText : "",
        message,
        history,
        problem: {
          title: problem.title,
          statement: problem.statement,
          inputFormat: problem.inputFormat,
          outputFormat: problem.outputFormat,
          constraints: problem.constraints,
        },
      });
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
      if (mode === "hint") setHintLevel((l) => Math.min(3, l + 1));
    } catch (e) {
      setMessages((m) => m.slice(0, -1));
      setError(e instanceof Error ? e.message : "The AI helper could not answer.");
    } finally {
      setBusy(false);
    }
  };

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    void ask("chat", text, text);
  };

  if (!signedIn) {
    return <p className="p-6 text-center text-sm text-muted-foreground">Sign in to get hints and help with errors from the AI helper.</p>;
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap gap-2 border-b border-border p-3">
        <Button size="sm" variant="outline" disabled={busy} onClick={() => ask("hint", `Give me hint ${hintLevel} of 3`)}>
          <Lightbulb className="mr-1.5 h-4 w-4" /> Hint {hintLevel} of 3
        </Button>
        <Button size="sm" variant="outline" disabled={busy || !failureText} onClick={() => ask("explain", "Explain my error")}
          title={failureText ? undefined : "Run your code first; this explains a failed run."}>
          <Bug className="mr-1.5 h-4 w-4" /> Explain my error
        </Button>
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {messages.length === 0 && !busy && (
          <div className="rounded-lg border border-dashed border-border p-5 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-primary" />
            <p className="mt-2 text-sm font-medium text-foreground">Stuck? Ask the AI helper.</p>
            <p className="mt-1 text-xs text-muted-foreground">Hints start small and get more detailed. It guides you to the answer instead of giving it away. Each reply uses 1 AI credit.</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "ml-auto w-fit max-w-[85%] rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground" : "rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground"}>
            {m.role === "user" ? m.content : (
              <div className="prose prose-sm max-w-none prose-pre:bg-muted prose-pre:text-foreground prose-code:before:content-none prose-code:after:content-none">
                <ReactMarkdown>{m.content}</ReactMarkdown>
              </div>
            )}
          </div>
        ))}
        {busy && <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status"><Loader2 className="h-4 w-4 animate-spin text-primary" /> Thinking…</p>}
        {error && <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">{error}</p>}
        <div ref={endRef} />
      </div>
      <form className="flex items-end gap-2 border-t border-border p-3" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder="Ask about this problem or your code"
          aria-label="Message the AI helper"
          rows={1}
          maxLength={2000}
          className="min-h-10 resize-none"
        />
        <Button type="submit" size="icon" disabled={busy || !draft.trim()} aria-label="Send"><Send className="h-4 w-4" /></Button>
      </form>
    </div>
  );
};

export default CoachPanel;
