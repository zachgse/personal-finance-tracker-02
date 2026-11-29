import { z } from "zod";
import { CATEGORIES, TRANSACTION_TYPES } from "@/types/transaction";
import { dateFromInput } from "@/utils/format";

// Mirrors DATABASE.md validation limits and firestore.rules.
export const transactionFormSchema = z
  .object({
    type: z.enum(TRANSACTION_TYPES, { error: "Type is required" }),
    category: z.string().min(1, "Category is required"),
    amount: z
      .string()
      .trim()
      .min(1, "Amount is required")
      .pipe(
        z.coerce
          .number<string>({ error: "Enter a valid number" })
          .finite("Enter a valid number")
          .gt(0, "Amount must be greater than 0")
          .lt(1e12, "Amount is too large"),
      ),
    description: z
      .string()
      .trim()
      .min(1, "Description is required")
      .max(200, "Max 200 characters"),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Date is required")
      .refine(
        (s) => dateFromInput(s).toISOString().slice(0, 10) === s,
        "Enter a valid date",
      ),
  })
  .superRefine((v, ctx) => {
    const allowed: readonly string[] = CATEGORIES[v.type];
    if (v.category && !allowed.includes(v.category)) {
      ctx.addIssue({
        code: "custom",
        path: ["category"],
        message: `Invalid category for ${v.type}`,
      });
    }
  });

/** Firestore document ID received from the client (update and delete). */
export const transactionIdSchema = z
  .string()
  .min(1, "Invalid transaction ID")
  .refine((id) => !id.includes("/"), "Invalid transaction ID");

/** Raw form values (strings). */
export type TransactionFormInput = z.input<typeof transactionFormSchema>;
/** Parsed values. */
export type TransactionFormOutput = z.output<typeof transactionFormSchema>;
