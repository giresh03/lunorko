// Shared rules for the coding practice judge: supported languages and how an
// answer is marked right or wrong. Imported by the run-code function and tests.

export const PRACTICE_LANGUAGES = {
  c: { label: "C", judge0Id: 50, cpuSeconds: 2 },
  cpp: { label: "C++", judge0Id: 54, cpuSeconds: 2 },
  python: { label: "Python", judge0Id: 71, cpuSeconds: 5 },
  java: { label: "Java", judge0Id: 62, cpuSeconds: 4 },
} as const;

export type PracticeLanguage = keyof typeof PRACTICE_LANGUAGES;

export const isPracticeLanguage = (value: unknown): value is PracticeLanguage =>
  typeof value === "string" && Object.prototype.hasOwnProperty.call(PRACTICE_LANGUAGES, value);

/** Ignore trailing spaces on each line and blank lines at the end; everything else must match. */
export const normalizeOutput = (text: string): string =>
  text.replace(/\r\n?/g, "\n").split("\n").map((line) => line.replace(/[ \t]+$/, "")).join("\n").replace(/\n+$/, "");

export const outputsMatch = (actual: string, expected: string): boolean =>
  normalizeOutput(actual) === normalizeOutput(expected);

export type TestStatus = "passed" | "wrong_answer" | "compile_error" | "runtime_error" | "time_limit" | "error";

export interface ExecutionResult {
  /** Judge0 status id: 3 accepted, 5 time limit, 6 compile error, 7-12 runtime errors, 13+ internal. */
  statusId: number;
  stdout: string;
  stderr: string;
  compileOutput: string;
}

export const gradeExecution = (result: ExecutionResult, expected: string | null): TestStatus => {
  if (result.statusId === 6) return "compile_error";
  if (result.statusId === 5) return "time_limit";
  if (result.statusId >= 7 && result.statusId <= 12) return "runtime_error";
  if (result.statusId !== 3 && result.statusId !== 4) return "error";
  if (expected === null) return "passed";
  return outputsMatch(result.stdout, expected) ? "passed" : "wrong_answer";
};

export type Verdict = "accepted" | TestStatus;

/** A submission is accepted only when every test passed; otherwise it takes the first failure. */
export const overallVerdict = (statuses: TestStatus[]): Verdict => {
  if (statuses.length === 0) return "error";
  const firstFailure = statuses.find((s) => s !== "passed");
  return firstFailure ?? "accepted";
};
