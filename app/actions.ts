"use server";

import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import {
  createTransaction,
  deleteTransaction,
  TransactionNotFoundError,
  updateTransaction,
} from "@/lib/transactions";
import { passwordSchema } from "@/utils/passwordSchema";
import {
  transactionFormSchema,
  transactionIdSchema,
  type TransactionFormInput,
} from "@/utils/transactionSchema";

export type ActionResult = { ok: true } | { ok: false; error: string };

export type VerifyPasswordResult =
  | { ok: true }
  | { ok: false; reason: "incorrect" }
  | { ok: false; reason: "invalid" | "config"; error: string };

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

/** Never log or return either password. */
export async function verifyPasswordAction(
  password: string,
): Promise<VerifyPasswordResult> {
  const expected = passwordSchema.safeParse(process.env.APP_PASSWORD);
  if (!expected.success) {
    console.error(
      "verifyPassword failed: APP_PASSWORD is missing or not exactly 6 digits",
    );
    return {
      ok: false,
      reason: "config",
      error:
        "Password lock is not configured. Set APP_PASSWORD to exactly 6 digits.",
    };
  }
  const parsed = passwordSchema.safeParse(password);
  if (!parsed.success) {
    return {
      ok: false,
      reason: "invalid",
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }
  // Both values passed the schema, so the buffers have equal length.
  const matches = timingSafeEqual(
    Buffer.from(parsed.data),
    Buffer.from(expected.data),
  );
  return matches ? { ok: true } : { ok: false, reason: "incorrect" };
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
