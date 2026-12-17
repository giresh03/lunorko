import Navbar from "@/components/Navbar";
import ProblemList from "@/components/practice/ProblemList";

const PracticeProblems = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <main className="container mx-auto px-4 pb-16 pt-24 lg:px-6">
      <header className="mb-8 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">DSA &amp; Competitive Programming</p>
        <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">Practice Problems</h1>
        <p className="mt-3 text-muted-foreground">
          Classic problems from beginner to advanced, including questions commonly asked in company interviews. Solve them in C, C++, Python or Java with test cases and an AI helper beside you.
        </p>
      </header>
      <ProblemList />
    </main>
  </div>
);

export default PracticeProblems;
