import problemsJson from "./problems.json";

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";
export type PracticeLanguage = "c" | "cpp" | "python" | "java";

export interface PracticeProblem {
  id: string;
  number: number;
  title: string;
  difficulty: Difficulty;
  topics: string[];
  companies: string[];
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  note: string;
  samples: Array<{ input: string; output: string }>;
}

export const problems = problemsJson as PracticeProblem[];
export const getProblem = (id: string | undefined) => problems.find((p) => p.id === id);

export const DIFFICULTIES: Difficulty[] = ["Beginner", "Intermediate", "Advanced"];
export const ALL_TOPICS = Array.from(new Set(problems.flatMap((p) => p.topics))).sort();
export const ALL_COMPANIES = Array.from(new Set(problems.flatMap((p) => p.companies))).sort();

export const LANGUAGES: Array<{ id: PracticeLanguage; label: string; monaco: string; file: string }> = [
  { id: "python", label: "Python", monaco: "python", file: "main.py" },
  { id: "cpp", label: "C++", monaco: "cpp", file: "main.cpp" },
  { id: "c", label: "C", monaco: "c", file: "main.c" },
  { id: "java", label: "Java", monaco: "java", file: "Main.java" },
];

/** Every problem reads from standard input and prints to standard output, so one starter per language fits all. */
export const STARTER_CODE: Record<PracticeLanguage, string> = {
  python: `import sys

def main():
    data = sys.stdin.read().split()
    # data holds every value from the input, in order
    # Write your solution here

main()
`,
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Read the input with cin and print the answer with cout
    // Write your solution here

    return 0;
}
`,
  c: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    // Read the input with scanf and print the answer with printf
    // Write your solution here

    return 0;
}
`,
  java: `import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        // Read the input with br.readLine() and print the answer with System.out.println
        // Write your solution here

    }
}
`,
};

export const difficultyClass: Record<Difficulty, string> = {
  Beginner: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Intermediate: "border-amber-200 bg-amber-50 text-amber-700",
  Advanced: "border-rose-200 bg-rose-50 text-rose-700",
};
