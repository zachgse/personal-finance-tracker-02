import { connection } from "next/server";
import { Suspense } from "react";
import Dashboard from "@/components/Dashboard";
import Loading from "@/components/Loading";
import { getTransactions } from "@/lib/transactions";

// The password gate withholds this page while locked, so skip instant validation.
export const instant = false;

async function DashboardContent() {
  await connection(); // Firestore reads are not fetch: opt out of prerendering
  return <Dashboard initialTransactions={await getTransactions()} />;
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
