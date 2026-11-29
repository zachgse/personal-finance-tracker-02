import { connection } from "next/server";
import { Suspense } from "react";
import AddTransaction from "@/components/AddTransaction";
import Loading from "@/components/Loading";
import TransactionList from "@/components/TransactionList";
import { getTransactions } from "@/lib/transactions";

// The password gate withholds this page while locked, so skip instant validation.
export const instant = false;

async function Transactions() {
  await connection(); // Firestore reads are not fetch: opt out of prerendering
  return <TransactionList transactions={await getTransactions()} />;
}

export default function TransactionsPage() {
  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <AddTransaction />
      </div>
      <Suspense fallback={<Loading />}>
        <Transactions />
      </Suspense>
    </>
  );
}
