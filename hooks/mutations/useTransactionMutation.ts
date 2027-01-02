import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  deleteTransaction,
  Transaction,
} from "../../lib/services/transactions";
import { useSupabase } from "../useSupabase";
export function useDeleteTransaction() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      tx: Pick<Transaction, "id" | "account_id" | "amount" | "type">,
    ) => deleteTransaction(supabase, tx.id, tx.account_id, tx.amount, tx.type),
    onMutate: async (tx) => {
      const queryKey = ["transactions"] as const;
      await queryClient.cancelQueries({ queryKey });
      const previousTransactions = queryClient.getQueriesData<Transaction[]>({
        queryKey,
      });

      queryClient.setQueriesData<Transaction[]>({ queryKey }, (transactions) =>
        transactions?.filter((transaction) => transaction.id !== tx.id),
      );

      return { previousTransactions };
    },
    onError: (_error, _tx, context) => {
      context?.previousTransactions.forEach(([queryKey, transactions]) => {
        queryClient.setQueryData(queryKey, transactions);
      });
    },
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["transactions"] }),
        queryClient.invalidateQueries({ queryKey: ["accounts"] }),
      ]);
    },
  });
}
