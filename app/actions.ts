"use server";

import { revalidatePath } from "next/cache";
import {
  createTransaction,
  deleteTransaction,
  TransactionNotFoundError,
  updateTransaction,
} from "@/lib/transactions";
import {
  transactionFormSchema,
  transactionIdSchema,
  type TransactionFormInput,
} from "@/utils/transactionSchema";

export type ActionResult = { ok: true } | { ok: false; error: string };

function invalidInput(message: string | undefined): ActionResult {
  return { ok: false, error: message ?? "Invalid input" };
}

function revalidateTransactionViews() {
  revalidatePath("/");
  revalidatePath("/transactions");
}

function mutationFailure(
  operation: string,
  error: unknown,
  fallback: string,
): ActionResult {
  console.error(`${operation} failed:`, error);
  // The displayed list is stale if the record is already gone.
  if (error instanceof TransactionNotFoundError) revalidateTransactionViews();
  return {
    ok: false,
    error: error instanceof Error ? error.message : fallback,
  };
}

export async function createTransactionAction(
  input: TransactionFormInput,
): Promise<ActionResult> {
  const parsed = transactionFormSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error.issues[0]?.message);
  try {
    await createTransaction(parsed.data);
  } catch (error) {
    return mutationFailure(
      "createTransaction",
      error,
      "Failed to create transaction",
    );
  }
  revalidateTransactionViews();
  return { ok: true };
}

export async function updateTransactionAction(
  id: string,
  input: TransactionFormInput,
): Promise<ActionResult> {
  const parsedId = transactionIdSchema.safeParse(id);
  if (!parsedId.success) return invalidInput(parsedId.error.issues[0]?.message);
  const parsed = transactionFormSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error.issues[0]?.message);
  try {
    await updateTransaction(parsedId.data, parsed.data);
  } catch (error) {
    return mutationFailure(
      "updateTransaction",
      error,
      "Failed to update transaction",
    );
  }
  revalidateTransactionViews();
  return { ok: true };
}

export async function deleteTransactionAction(
  id: string,
): Promise<ActionResult> {
  const parsedId = transactionIdSchema.safeParse(id);
  if (!parsedId.success) return invalidInput(parsedId.error.issues[0]?.message);
  try {
    await deleteTransaction(parsedId.data);
  } catch (error) {
    return mutationFailure(
      "deleteTransaction",
      error,
      "Failed to delete transaction",
    );
  }
  revalidateTransactionViews();
  return { ok: true };
}
