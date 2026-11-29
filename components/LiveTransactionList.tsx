"use client";

import LiveUpdateError from "@/components/LiveUpdateError";
import TransactionList from "@/components/TransactionList";
import { useLiveTransactions } from "@/lib/useLiveTransactions";
import type { Transaction } from "@/types/transaction";

export default function LiveTransactionList({
  initialTransactions,
}: {
  initialTransactions: Transaction[];
}) {
  const { transactions, error } = useLiveTransactions(initialTransactions);

  return (
    <div className="space-y-4">
      {error && <LiveUpdateError message={error} />}
      <TransactionList transactions={transactions} editable />
    </div>
  );
}
