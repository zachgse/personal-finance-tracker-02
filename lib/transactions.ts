import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import {
  TRANSACTIONS_COLLECTION,
  type Transaction,
  type TransactionDoc,
} from "@/types/transaction";
import { dateFromInput } from "@/utils/format";
import type { TransactionFormOutput } from "@/utils/transactionSchema";

export async function getTransactions(): Promise<Transaction[]> {
  const snap = await getDocs(
    query(
      collection(getDb(), TRANSACTIONS_COLLECTION),
      orderBy("date", "asc"),
    ),
  );
  return snap.docs.map((s) => {
    const d = s.data() as TransactionDoc; // single boundary cast (DATABASE.md)
    return {
      ...d,
      id: s.id,
      date: d.date.toDate().toISOString(),
      createdAt: d.createdAt ? d.createdAt.toDate().toISOString() : null,
    };
  });
}

/** Input must already be validated with transactionFormSchema. */
export async function createTransaction({
  type,
  category,
  amount,
  description,
  date,
}: TransactionFormOutput): Promise<void> {
  await addDoc(collection(getDb(), TRANSACTIONS_COLLECTION), {
    type,
    category,
    amount,
    description,
    date: Timestamp.fromDate(dateFromInput(date)),
    createdAt: serverTimestamp(),
  });
}
