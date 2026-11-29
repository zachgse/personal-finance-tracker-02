import TransactionActions from "@/components/TransactionActions";
import type { Transaction } from "@/types/transaction";
import { formatCurrency, formatDate } from "@/utils/format";

export default function TransactionList({
  transactions,
  editable = false,
}: {
  transactions: Transaction[];
  /** Shows the edit and delete buttons on each row. */
  editable?: boolean;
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
        <li
          key={t.id}
          className="flex items-center justify-between gap-3 p-3 sm:gap-4"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{t.description}</p>
            <p className="text-xs text-neutral-500">
              {t.category} · {t.type} · {formatDate(t.date)}
            </p>
          </div>
          {/* Stacked on narrow screens to leave room for the description. */}
          <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-4">
            <p
              className={
                t.type === "Saving"
                  ? "text-sm font-semibold text-green-600"
                  : "text-sm font-semibold text-red-600"
              }
            >
              {t.type === "Saving" ? "+" : "-"}
              {formatCurrency(t.amount)}
            </p>
            {editable && <TransactionActions transaction={t} />}
          </div>
        </li>
      ))}
    </ul>
  );
}
