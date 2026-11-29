import { useEffect, useState } from "react";
import { subscribeToTransactions } from "@/lib/transactions";
import type { Transaction } from "@/types/transaction";

/**
 * Keeps server-rendered transactions up to date with a Firestore listener.
 * Returns `initial` until the first snapshot arrives, and again if the listener
 * fails, so later server refreshes still show.
 */
export function useLiveTransactions(initial: Transaction[]) {
  const [live, setLive] = useState<Transaction[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The cleanup also runs when Next.js hides the page after navigating away.
  useEffect(
    () =>
      subscribeToTransactions(
        (transactions) => {
          setLive(transactions);
          setError(null);
        },
        (listenerError) => {
          console.error("Transaction listener failed:", listenerError);
          setLive(null);
          setError(listenerError.message);
        },
      ),
    [],
  );

  return { transactions: live ?? initial, error };
}
