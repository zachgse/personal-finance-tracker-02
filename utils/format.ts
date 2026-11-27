import {
  CATEGORIES,
  type Transaction,
  type TransactionType,
} from "@/types/transaction";

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
});

export function formatCurrency(amount: number): string {
  return currency.format(amount);
}

/** Dates are stored at noon UTC; always display in UTC. */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-PH", {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** "YYYY-MM-DD" to noon UTC (see DATABASE.md). */
export function dateFromInput(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

/** User's local today as "YYYY-MM-DD". */
export function todayInputValue(): string {
  return new Date().toLocaleDateString("en-CA");
}

export interface CategoryTotal {
  category: string;
  total: number;
}

export interface TransactionSummary {
  savings: number;
  expenses: number;
  balance: number;
  breakdown: Record<TransactionType, CategoryTotal[]>;
}

export function summarizeTransactions(
  transactions: Transaction[],
): TransactionSummary {
  const totals: Record<TransactionType, number> = { Saving: 0, Expense: 0 };
  const byCategory: Record<TransactionType, Map<string, number>> = {
    Saving: new Map(),
    Expense: new Map(),
  };
  for (const t of transactions) {
    totals[t.type] += t.amount;
    byCategory[t.type].set(
      t.category,
      (byCategory[t.type].get(t.category) ?? 0) + t.amount,
    );
  }
  const list = (type: TransactionType): CategoryTotal[] =>
    CATEGORIES[type]
      .map((category) => ({
        category,
        total: byCategory[type].get(category) ?? 0,
      }))
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total);
  return {
    savings: totals.Saving,
    expenses: totals.Expense,
    balance: totals.Saving - totals.Expense,
    breakdown: { Saving: list("Saving"), Expense: list("Expense") },
  };
}
