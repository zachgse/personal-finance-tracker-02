import { FirebaseError } from "firebase/app";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  updateDoc,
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
      orderBy("date", "desc"),
    ),
  );
  return snap.docs.map((s) => {
    const d = s.data() as TransactionDoc; // single boundary cast (DATABASE.md)
    // Listed explicitly: rows are passed to Client Components, so unexpected
    // stored fields must not leak into the serialized object.
    return {
      id: s.id,
      type: d.type,
      category: d.category,
      amount: d.amount,
      description: d.description,
      date: d.date.toDate().toISOString(),
      createdAt: d.createdAt ? d.createdAt.toDate().toISOString() : null,
    } as Transaction;
  });
}

/**
 * Input must already be validated with transactionFormSchema.
 * Returns the new document ID.
 */
export async function createTransaction({
  type,
  category,
  amount,
  description,
  date,
}: TransactionFormOutput): Promise<string> {
  const ref = await addDoc(collection(getDb(), TRANSACTIONS_COLLECTION), {
    type,
    category,
    amount,
    description,
    date: Timestamp.fromDate(dateFromInput(date)),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export class TransactionNotFoundError extends Error {
  constructor() {
    super("This transaction no longer exists.");
    this.name = "TransactionNotFoundError";
  }
}

/** `id` and input must already be validated (see utils/transactionSchema). */
export async function updateTransaction(
  id: string,
  { type, category, amount, description, date }: TransactionFormOutput,
): Promise<void> {
  const ref = doc(getDb(), TRANSACTIONS_COLLECTION, id);
  try {
    // createdAt is preserved by leaving it out (see DATABASE.md).
    await updateDoc(ref, {
      type,
      category,
      amount,
      description,
      date: Timestamp.fromDate(dateFromInput(date)),
    });
  } catch (error) {
    // The rules report a missing document as permission-denied, which can also
    // mean invalid data, so confirm that it is actually gone.
    if (
      error instanceof FirebaseError &&
      (error.code === "not-found" || error.code === "permission-denied") &&
      !(await getDoc(ref)).exists()
    ) {
      throw new TransactionNotFoundError();
    }
    throw error;
  }
}

/** `id` must already be validated with transactionIdSchema. */
export async function deleteTransaction(id: string): Promise<void> {
  const db = getDb();
  const ref = doc(db, TRANSACTIONS_COLLECTION, id);
  // deleteDoc succeeds silently on a missing document, so check in a transaction.
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new TransactionNotFoundError();
    tx.delete(ref);
  });
}
