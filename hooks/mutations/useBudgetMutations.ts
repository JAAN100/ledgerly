import { useUser } from "@clerk/expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../lib/query/keys";
import { upsertBudget } from "../../lib/services/budgets";
import { useSupabase } from "../useSupabase";
export function useBudgetMutations() {
  const { user } = useUser();
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (amount: number) => upsertBudget(supabase, user!.id, amount),
    onSuccess: (budget) => {
      queryClient.setQueryData(queryKeys.budgets(user?.id), budget);
    },
  });
}
