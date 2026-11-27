import type { Transaction } from "@/types/transaction";
import { formatCurrency, formatDate } from "@/utils/format";

export default function TransactionList({
  transactions,
}: {
  transactions: Transaction[];
}) {
  if (transactions.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500">
        No transactions yet.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-neutral-200 rounded-md border border-neutral-200">
      {transactions.map((t) => (
        <li key={t.id} className="flex items-center justify-between gap-4 p-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{t.description}</p>
            <p className="text-xs text-neutral-500">
              {t.category} · {t.type} · {formatDate(t.date)}
            </p>
          </div>
          <p
            className={
              t.type === "Saving"
                ? "shrink-0 text-sm font-semibold text-green-600"
                : "shrink-0 text-sm font-semibold text-red-600"
            }
          >
            {t.type === "Saving" ? "+" : "-"}
            {formatCurrency(t.amount)}
          </p>
        </li>
      ))}
    </ul>
  );
}
