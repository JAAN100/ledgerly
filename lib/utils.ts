import { format } from "date-fns";
import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Transaction } from "./services/transactions";
export const formatPrice = (
  value: number,
  currency: string = "INR",
): string => {
  const locale = currency === "INR" ? "en-IN" : undefined;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
};

function toCsvCell(value: string | number | null) {
  if (value === null) return "";
  const str = String(value);
  if (/[",\n"]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildCSV(transactions: Transaction[]) {
  const header = [
    "Date",
    "Type",
    "Category",
    "Description",
    "Amount",
    "Input Method",
  ];

  const rows = transactions.map((tx) => [
    tx.date,
    tx.type,
    tx.category,
    tx.description,
    tx.amount.toString(),
    tx.input_method,
  ]);

  return [header, ...rows]
    .map((row) => row.map(toCsvCell).join(","))
    .join("\n");
}

const EXPORT_WINDOW_DAYS = 30;
export async function exportTransactionsToCSV(transactions: Transaction[]) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - EXPORT_WINDOW_DAYS);

  const recentTransactions = transactions.filter(
    (tx) => new Date(tx.date) >= cutoff,
  );

  const csv = buildCSV(recentTransactions);
  const fileName = `transactions_${format(new Date(), "yyyy-MM-dd")}.csv`;
  const file = new File(new Directory(Paths.cache), fileName);
  if (file.exists) file.delete();
  file.create();
  file.write(csv);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: "text/csv",
      dialogTitle: "Share Transactions CSV",
      UTI: "public.comma-separated-values-text",
    });
  }
  return { count: recentTransactions.length, uri: file.uri };
}
