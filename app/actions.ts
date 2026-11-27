"use server";

import { revalidatePath } from "next/cache";
import { createTransaction } from "@/lib/transactions";
import {
  transactionFormSchema,
  type TransactionFormInput,
} from "@/utils/transactionSchema";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function createTransactionAction(
  input: TransactionFormInput,
): Promise<ActionResult> {
  const parsed = transactionFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await createTransaction(parsed.data);
  } catch (error) {
    console.error("createTransaction failed:", error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to create transaction",
    };
  }
  revalidatePath("/");
  revalidatePath("/transactions");
  return { ok: true };
}
