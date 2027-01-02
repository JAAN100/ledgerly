import { SupabaseClient } from "@supabase/supabase-js";
import { CategoryKey } from "../../constants/categories";
export type TransactionType = "INCOME" | "EXPENSE";
export type InputMethod = "MANUAL" | "RECEIPT_SCAN" | "VOICE";

export type Transaction = {
  id: string;
  user_id: string;
  account_id: string;
  type: TransactionType;
  amount: number;
  category: CategoryKey;
  description: string | null;
  date: string;
  status: string;
  input_method: InputMethod;
  voice_transcript: string | null;
  is_flagged: boolean;
  flag_reason: string | null;
  created_at: string;
  updated_at: string;
};

export type TransactionFilters = {
  type?: TransactionType | null;
  accountId?: string | null;
};

export async function getTransactions(
  supabase: SupabaseClient,
  userId: string,
  filter: TransactionFilters = {},
) {
  let query = supabase.from("transactions").select("*").eq("user_id", userId);

  if (filter.type) {
    query = query.eq("type", filter.type);
  }
  if (filter.accountId) {
    query = query.eq("account_id", filter.accountId);
  }
  const { data, error } = await query.order("date", { ascending: false });
  if (error) {
    throw error;
  }
  return data as Transaction[];
}

export async function deleteTransaction(
  supabase: SupabaseClient,
  transactionId: string,
  accountId: string,
  amount: number,
  type: TransactionType,
) {
  const { error: deleteError } = await supabase
    .from("transactions")
    .delete()
    .eq("id", transactionId);
  if (deleteError) {
    throw deleteError;
  }

  const { data: accountData, error: accountError } = await supabase
    .from("accounts")
    .select("balance")
    .eq("id", accountId)
    .single();
  if (accountError) {
    throw accountError;
  }

  const delta = type === "INCOME" ? -amount : amount;

  const { error: balanceError } = await supabase
    .from("accounts")
    .update({ balance: accountData.balance + delta })
    .eq("id", accountId);
  if (balanceError) {
    throw balanceError;
  }
  return { error: null };
}
