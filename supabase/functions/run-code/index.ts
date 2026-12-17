import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import hiddenTests from "./hiddenTests.json" with { type: "json" };
import {
  PRACTICE_LANGUAGES,
  gradeExecution,
  overallVerdict,
  type ExecutionResult,
  type PracticeLanguage,
  type TestStatus,
} from "../_shared/practiceJudge.ts";

type TestCase = { input: string; output: string };
const TESTS = hiddenTests as Record<string, TestCase[]>;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const languageSchema = z.enum(["c", "cpp", "python", "java"]);
const BodySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status") }),
  z.object({
    action: z.literal("run"),
    language: languageSchema,
    code: z.string().min(1).max(20000),
    problemId: z.string().min(1).max(100),
    sampleCount: z.number().int().min(0).max(4).default(2),
    customInputs: z.array(z.string().max(5000)).max(3).default([]),
  }),
  z.object({
    action: z.literal("submit"),
    language: languageSchema,
    code: z.string().min(1).max(20000),
    problemId: z.string().min(1).max(100),
  }),
]);

// ---- Hosted code runner (Judge0-compatible API) ----
const runnerConfig = () => {
  const key = Deno.env.get("JUDGE0_API_KEY") ?? "";
  const base = (Deno.env.get("JUDGE0_API_URL") || "https://judge0-ce.p.rapidapi.com").replace(/\/+$/, "");
  return { key, base, configured: key.length > 0 };
};

const b64 = (text: string) => {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};
const unb64 = (text: string | null | undefined) => {
  if (!text) return "";
  try {
    const bin = atob(text.replace(/\n/g, ""));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return "";
  }
};

class RunnerError extends Error {}

async function execute(language: PracticeLanguage, code: string, stdin: string): Promise<ExecutionResult> {
  const { key, base } = runnerConfig();
  const host = new URL(base).host;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (host.includes("rapidapi")) {
    headers["X-RapidAPI-Key"] = key;
    headers["X-RapidAPI-Host"] = host;
  } else {
    headers["X-Auth-Token"] = key;
    headers["Authorization"] = `Bearer ${key}`;
  }
  const lang = PRACTICE_LANGUAGES[language];
  const res = await fetch(`${base}/submissions?base64_encoded=true&wait=true&fields=stdout,stderr,compile_output,status,message`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      language_id: lang.judge0Id,
      source_code: b64(code),
      stdin: b64(stdin),
      cpu_time_limit: lang.cpuSeconds,
      wall_time_limit: lang.cpuSeconds * 3,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    console.error("[run-code] runner error", res.status, text.slice(0, 300));
    if (res.status === 429) throw new RunnerError("The code runner has reached its usage limit for now. Please try again later.");
    if (res.status === 401 || res.status === 403) throw new RunnerError("The code runner rejected its key. Please ask the site owner to check it.");
    throw new RunnerError("The code runner is not responding. Please try again.");
  }
  const data = await res.json();
  return {
    statusId: Number(data?.status?.id ?? 13),
    stdout: unb64(data?.stdout),
    stderr: unb64(data?.stderr) || unb64(data?.message),
    compileOutput: unb64(data?.compile_output),
  };
}

const clip = (text: string, max = 4000) => (text.length > max ? `${text.slice(0, max)}\n… (output shortened)` : text);

interface TestReport {
  kind: "sample" | "custom" | "hidden";
  status: TestStatus;
  input?: string;
  expected?: string;
  output?: string;
  error?: string;
}

async function runTests(
  language: PracticeLanguage,
  code: string,
  cases: Array<{ kind: TestReport["kind"]; input: string; expected: string | null }>,
): Promise<TestReport[]> {
  const report = (c: (typeof cases)[number], r: ExecutionResult): TestReport => {
    const status = gradeExecution(r, c.expected);
    const visible = c.kind !== "hidden";
    return {
      kind: c.kind,
      status,
      ...(visible ? { input: clip(c.input, 2000), output: clip(r.stdout), ...(c.expected !== null ? { expected: clip(c.expected) } : {}) } : {}),
      ...(status === "compile_error" ? { error: clip(r.compileOutput) } : {}),
      ...(status === "runtime_error" || status === "error" ? { error: clip(r.stderr) } : {}),
    };
  };
  if (cases.length === 0) return [];
  // Run the first test alone: a compile error fails every test, so stop early.
  const first = report(cases[0], await execute(language, code, cases[0].input));
  if (first.status === "compile_error") return [first];
  const rest: TestReport[] = [];
  for (let i = 1; i < cases.length; i += 4) {
    const chunk = cases.slice(i, i + 4);
    const results = await Promise.all(chunk.map((c) => execute(language, code, c.input)));
    results.forEach((r, k) => rest.push(report(chunk[k], r)));
  }
  return [first, ...rest];
}

// ---- Legacy JavaScript runner used by the site-building workspace ----
function runJavaScript(code: string) {
  try {
    const logs: string[] = [];
    const fmt = (args: unknown[]) => args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ");
    const mockConsole = {
      log: (...args: unknown[]) => logs.push(fmt(args)),
      error: (...args: unknown[]) => logs.push("❌ " + fmt(args)),
      warn: (...args: unknown[]) => logs.push("⚠️ " + fmt(args)),
      info: (...args: unknown[]) => logs.push("ℹ️ " + fmt(args)),
    };
    new Function("console", code)(mockConsole);
    return { output: logs.length > 0 ? logs : ["✅ Code executed successfully (no output)"] };
  } catch (err) {
    return { output: [`❌ Error: ${err instanceof Error ? err.message : String(err)}`] };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
  const supabaseAuth = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();
  if (authError || !user) return json({ error: "Unauthorized" }, 401);

  try {
    const raw = await req.json().catch(() => null);
    if (!raw || typeof raw !== "object") return json({ error: "Invalid request" }, 400);

    // Legacy shape: { code, language } without an action.
    if (!("action" in raw)) {
      const { code, language } = raw as { code?: unknown; language?: unknown };
      if (!code || typeof code !== "string") return json({ error: "No code provided" }, 400);
      if (code.length > 10000) return json({ error: "Code too long (max 10,000 characters)" }, 400);
      if (language === "javascript" || language === "typescript") return json(runJavaScript(code));
      return json({ output: [`⚙️ ${String(language)} runs in the Practice Problems workspace.`] });
    }

    const parsed = BodySchema.safeParse(raw);
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const body = parsed.data;
    const { configured } = runnerConfig();

    if (body.action === "status") return json({ configured });
    if (!configured) return json({ error: "Running code is not switched on yet.", code: "runner_not_configured" }, 503);

    const tests = TESTS[body.problemId];
    if (!tests) return json({ error: "Unknown problem" }, 404);

    if (body.action === "run") {
      const cases = [
        ...tests.slice(0, body.sampleCount).map((t) => ({ kind: "sample" as const, input: t.input, expected: t.output })),
        ...body.customInputs.map((input) => ({ kind: "custom" as const, input, expected: null })),
      ];
      if (cases.length === 0) return json({ error: "Nothing to run" }, 400);
      const results = await runTests(body.language, body.code, cases);
      return json({ results, verdict: overallVerdict(results.map((r) => r.status)) });
    }

    // submit: the first two tests are the visible samples, the rest stay hidden.
    const cases = tests.map((t, i) => ({ kind: i < 2 ? ("sample" as const) : ("hidden" as const), input: t.input, expected: t.output }));
    const results = await runTests(body.language, body.code, cases);
    const statuses = results.map((r) => r.status);
    const compileFailed = results.length === 1 && statuses[0] === "compile_error";
    const verdict = compileFailed ? "compile_error" : overallVerdict(statuses);
    const passed = statuses.filter((s) => s === "passed").length;

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { error: saveError } = await admin.from("practice_submissions").insert({
      user_id: user.id,
      problem_id: body.problemId,
      language: body.language,
      status: verdict,
      passed_tests: passed,
      total_tests: cases.length,
      code: body.code,
    });
    if (saveError) console.error("[run-code] could not save submission:", saveError.message);

    return json({ results, verdict, passed, total: cases.length, saved: !saveError });
  } catch (e) {
    if (e instanceof RunnerError) return json({ error: e.message, code: "runner_failed" }, 502);
    console.error("[run-code] error:", e);
    return json({ error: "Something went wrong while running the code." }, 500);
  }
});
