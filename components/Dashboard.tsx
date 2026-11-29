"use client";

import LiveUpdateError from "@/components/LiveUpdateError";
import TransactionList from "@/components/TransactionList";
import { useLiveTransactions } from "@/lib/useLiveTransactions";
import type { Transaction, TransactionType } from "@/types/transaction";
import {
  formatCurrency,
  summarizeTransactions,
  type CategoryTotal,
} from "@/utils/format";

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-neutral-200 p-4">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function Breakdown({
  title,
  type,
  items,
}: {
  title: string;
  type: TransactionType;
  items: CategoryTotal[];
}) {
  const total = items.reduce((sum, i) => sum + i.total, 0);
  return (
    <div className="rounded-md border border-neutral-200 p-4">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-neutral-500">No data yet.</p>
      ) : (
        <ul className="space-y-3">
          {items.map(({ category, total: amount }) => (
            <li key={category}>
              <div className="mb-1 flex justify-between text-xs">
                <span>{category}</span>
                <span className="text-neutral-500">
                  {formatCurrency(amount)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-neutral-100">
                <div
                  className={
                    type === "Saving"
                      ? "h-2 rounded-full bg-green-500"
                      : "h-2 rounded-full bg-red-500"
                  }
                  style={{ width: `${(amount / total) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Dashboard({
  initialTransactions,
}: {
  initialTransactions: Transaction[];
}) {
  const { transactions, error } = useLiveTransactions(initialTransactions);
  const { savings, expenses, balance, breakdown } =
    summarizeTransactions(transactions);

  return (
    <div className="space-y-6">
      {error && <LiveUpdateError message={error} />}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total savings" value={formatCurrency(savings)} />
        <StatCard label="Total expenses" value={formatCurrency(expenses)} />
        <StatCard label="Balance" value={formatCurrency(balance)} />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Breakdown title="Savings by category" type="Saving" items={breakdown.Saving} />
        <Breakdown title="Expenses by category" type="Expense" items={breakdown.Expense} />
      </div>
      <section>
        <h2 className="mb-3 text-lg font-semibold">Recent transactions</h2>
        <TransactionList transactions={transactions.slice(0, 5)} />
      </section>
    </div>
  );
}
