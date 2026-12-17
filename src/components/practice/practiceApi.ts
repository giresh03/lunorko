import { supabase } from "@/integrations/supabase/client";
import type { PracticeLanguage } from "@/content/practice";

export type TestStatus = "passed" | "wrong_answer" | "compile_error" | "runtime_error" | "time_limit" | "error";
export type Verdict = "accepted" | TestStatus;

export interface TestReport {
  kind: "sample" | "custom" | "hidden";
  status: TestStatus;
  input?: string;
  expected?: string;
  output?: string;
  error?: string;
}

export interface JudgeResponse {
  results: TestReport[];
  verdict: Verdict;
  passed?: number;
  total?: number;
  saved?: boolean;
}

export const STATUS_LABEL: Record<Verdict, string> = {
  accepted: "Accepted",
  passed: "Passed",
  wrong_answer: "Wrong answer",
  compile_error: "Compile error",
  runtime_error: "Runtime error",
  time_limit: "Time limit exceeded",
  error: "Could not run",
};

/** Calls a backend function and turns a failed response into a readable Error. */
export async function callFunction<T>(name: string, body: unknown): Promise<T> {
  const { data, error } = await supabase.functions.invoke(name, { body: body as Record<string, unknown> });
  if (error) {
    let message = "Something went wrong. Please try again.";
    const context = (error as { context?: unknown }).context;
    if (context instanceof Response) {
      const payload = await context.json().catch(() => null);
      if (payload && typeof payload.error === "string") message = payload.error;
    }
    throw new Error(message);
  }
  return data as T;
}

export const fetchRunnerStatus = () => callFunction<{ configured: boolean }>("run-code", { action: "status" });

export const runCode = (args: { problemId: string; language: PracticeLanguage; code: string; customInputs: string[] }) =>
  callFunction<JudgeResponse>("run-code", { action: "run", sampleCount: 2, ...args });

export const submitCode = (args: { problemId: string; language: PracticeLanguage; code: string }) =>
  callFunction<JudgeResponse>("run-code", { action: "submit", ...args });

/** Plain-text summary of the first failing test, for the AI helper. */
export const describeFailure = (response: JudgeResponse | null): string => {
  if (!response) return "";
  const failed = response.results.find((r) => r.status !== "passed");
  if (!failed) return "";
  const parts = [`Result: ${STATUS_LABEL[failed.status]}`];
  if (failed.error) parts.push(`Message:\n${failed.error}`);
  if (failed.input !== undefined) parts.push(`Input:\n${failed.input}`);
  if (failed.expected !== undefined) parts.push(`Expected output:\n${failed.expected}`);
  if (failed.output !== undefined) parts.push(`Program output:\n${failed.output}`);
  if (failed.kind === "hidden") parts.push("This was a hidden test, so its input is not shown to the student.");
  return parts.join("\n\n").slice(0, 5500);
};
