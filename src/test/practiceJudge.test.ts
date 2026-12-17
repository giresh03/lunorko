import { describe, expect, it } from "vitest";
import { gradeExecution, isPracticeLanguage, outputsMatch, overallVerdict } from "../../supabase/functions/_shared/practiceJudge";
import problems from "../content/practice/problems.json";

const ok = (stdout: string) => ({ statusId: 3, stdout, stderr: "", compileOutput: "" });

describe("practice judge", () => {
  it("accepts an answer that differs only by trailing spaces and blank lines", () =>
    expect(outputsMatch("1 2 3 \r\n4\n\n", "1 2 3\n4")).toBe(true));
  it("rejects a different answer", () => expect(outputsMatch("9", "8")).toBe(false));
  it("rejects an answer with different letter case", () => expect(outputsMatch("yes", "Yes")).toBe(false));
  it("marks correct output as passed and wrong output as wrong answer", () => {
    expect(gradeExecution(ok("8\n"), "8\n")).toBe("passed");
    expect(gradeExecution(ok("7\n"), "8\n")).toBe("wrong_answer");
  });
  it("reports compile errors, time limits and crashes even if the output matches", () => {
    expect(gradeExecution({ ...ok("8"), statusId: 6 }, "8")).toBe("compile_error");
    expect(gradeExecution({ ...ok("8"), statusId: 5 }, "8")).toBe("time_limit");
    expect(gradeExecution({ ...ok("8"), statusId: 11 }, "8")).toBe("runtime_error");
  });
  it("custom input has no expected answer and passes when the program runs", () =>
    expect(gradeExecution(ok("anything"), null)).toBe("passed"));
  it("accepts a submission only when every test passes", () => {
    expect(overallVerdict(["passed", "passed"])).toBe("accepted");
    expect(overallVerdict(["passed", "wrong_answer", "time_limit"])).toBe("wrong_answer");
    expect(overallVerdict([])).toBe("error");
  });
  it("supports exactly C, C++, Python and Java", () => {
    expect(["c", "cpp", "python", "java"].every(isPracticeLanguage)).toBe(true);
    expect(isPracticeLanguage("javascript")).toBe(false);
  });
});

describe("practice problem bank", () => {
  it("has at least 20 problems, usable in every language, at each of three levels", () => {
    expect(problems.length).toBeGreaterThanOrEqual(80);
    for (const level of ["Beginner", "Intermediate", "Advanced"]) {
      expect(problems.filter((p) => p.difficulty === level).length).toBeGreaterThanOrEqual(20);
    }
  });
  it("gives every problem a unique id, company tags and at least two sample tests", () => {
    expect(new Set(problems.map((p) => p.id)).size).toBe(problems.length);
    for (const p of problems) {
      expect(p.companies.length).toBeGreaterThan(0);
      expect(p.samples.length).toBeGreaterThanOrEqual(2);
    }
  });
});
