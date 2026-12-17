import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type ProblemProgress = "solved" | "attempted";

/** Which problems the signed-in student has solved or tried, from their saved submissions. */
export const usePracticeProgress = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["practice-progress", user?.id ?? null],
    enabled: !!user,
    queryFn: async () => {
      const progress: Record<string, ProblemProgress> = {};
      const pageSize = 1000;
      for (let from = 0; ; from += pageSize) {
        const { data, error } = await supabase
          .from("practice_submissions")
          .select("id, problem_id, status")
          .order("id", { ascending: true })
          .range(from, from + pageSize - 1);
        if (error) throw error;
        for (const row of data ?? []) {
          if (row.status === "accepted") progress[row.problem_id] = "solved";
          else if (!progress[row.problem_id]) progress[row.problem_id] = "attempted";
        }
        if (!data || data.length < pageSize) break;
      }
      return progress;
    },
  });
};
