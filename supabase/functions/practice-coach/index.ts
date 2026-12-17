import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { GatewayError, streamResponse } from "npm:@lovable.dev/ai-gateway@0.3.6";
import type {} from "../_shared/ai-gateway/models.d.ts";

const ADMIN_EMAIL = "lunor.ko@gmail.com";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const BodySchema = z.object({
  mode: z.enum(["hint", "explain", "chat"]),
  problem: z.object({
    title: z.string().min(1).max(200),
    statement: z.string().max(4000),
    inputFormat: z.string().max(1500),
    outputFormat: z.string().max(1500),
    constraints: z.array(z.string().max(300)).max(12),
  }),
  language: z.enum(["c", "cpp", "python", "java"]),
  code: z.string().max(20000).default(""),
  hintLevel: z.number().int().min(1).max(3).default(1),
  errorText: z.string().max(6000).default(""),
  message: z.string().max(2000).default(""),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).max(10).default([]),
});

const LANG_NAMES = { c: "C", cpp: "C++", python: "Python", java: "Java" } as const;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
  const supabaseAuth = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();
  if (authError || !user) return json({ error: "Unauthorized" }, 401);

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  const body = parsed.data;

  if ((user.email || "").toLowerCase() !== ADMIN_EMAIL) {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data, error } = await admin.rpc("consume_ai_credit", { _user_id: user.id, _amount: 1, _feature: "practice-coach" });
    if (error) {
      console.error("[practice-coach] credit error:", error.message);
      return json({ error: "Could not verify your AI credits", code: "credit_check_failed" }, 500);
    }
    const credit = data as { allowed: boolean; balance: number } | null;
    if (!credit?.allowed) {
      return json({ error: "You've used all your AI credits. Top up or upgrade your plan to keep using the AI helper.", code: "credits_exhausted" }, 402);
    }
  }

  const lang = LANG_NAMES[body.language];
  const instructions = `You are the Lunor.AI coding coach helping one college student practise a programming problem in ${lang}.
The student reads input from standard input and prints the answer to standard output.

RULES
- Be encouraging, precise and brief (under 170 words unless asked for more).
- Never write the complete solution unless the student explicitly asks for the full answer. Guide them to it.
- Use short ${lang} snippets (a few lines at most) only when they make a point clearer.
- When explaining an error, name the exact line or construct that causes it, say why in plain words, and say how to fix it.
- Plain Markdown. No headings.`;

  const problemText = `PROBLEM: ${body.problem.title}
${body.problem.statement}
Input: ${body.problem.inputFormat}
Output: ${body.problem.outputFormat}
Constraints: ${body.problem.constraints.join("; ")}`;
  const codeText = body.code.trim() ? `\n\nSTUDENT'S CURRENT ${lang} CODE:\n\`\`\`\n${body.code}\n\`\`\`` : "\n\nThe student has not written any code yet.";

  let ask: string;
  if (body.mode === "hint") {
    const depth = body.hintLevel === 1
      ? "Give hint 1 of 3: a small nudge about how to think about the problem. Do not name the algorithm outright and do not show code."
      : body.hintLevel === 2
        ? "Give hint 2 of 3: name the right approach or data structure and why it fits. No code."
        : "Give hint 3 of 3: outline the solution as numbered steps in plain words, mention the edge cases to watch, and at most a 3-line snippet. Still not the full program.";
    ask = `${depth} Take the student's code into account so the hint moves them forward from where they are.`;
  } else if (body.mode === "explain") {
    ask = `The student ran the code and got this result:\n\`\`\`\n${body.errorText || "(no error text was captured)"}\n\`\`\`\nExplain what went wrong and how to fix it, without rewriting the whole program.`;
  } else {
    ask = body.message || "Help me with this problem.";
  }

  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions,
      input: [
        ...body.history.map((m) => ({ role: m.role, content: m.content })),
        { role: "user" as const, content: `${problemText}${codeText}\n\n${ask}` },
      ],
    });
    let reply = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") reply += event.delta;
    }
    if (!reply.trim()) return json({ error: "The AI helper returned an empty answer. Please try again." }, 502);
    return json({ reply });
  } catch (e) {
    if (e instanceof GatewayError) {
      console.error("[practice-coach] gateway error:", e.code, e.httpStatus, e.message);
      if (e.httpStatus === 402) return json({ error: "The AI helper is out of credits. Please tell the site owner.", code: "ai_credits" }, 402);
      if (e.httpStatus === 429) return json({ error: "The AI helper is busy. Please try again in a moment." }, 429);
      return json({ error: "The AI helper could not answer right now." }, 502);
    }
    console.error("[practice-coach] error:", e);
    return json({ error: "The AI helper could not answer right now." }, 500);
  }
});
