import { connection } from "next/server";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import TransactionList from "@/components/TransactionList";
import { getTransactions } from "@/lib/transactions";
import type { TransactionType } from "@/types/transaction";
import {
  formatCurrency,
  summarizeTransactions,
  type CategoryTotal,
} from "@/utils/format";

// The password gate withholds this page while locked, so skip instant validation.
export const instant = false;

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

async function DashboardContent() {
  await connection(); // Firestore reads are not fetch: opt out of prerendering
  const transactions = await getTransactions();
  const { savings, expenses, balance, breakdown } =
    summarizeTransactions(transactions);

  return (
    <div className="space-y-6">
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

export default function DashboardPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>
      <Suspense fallback={<Loading />}>
        <DashboardContent />
      </Suspense>
    </>
  );
}
