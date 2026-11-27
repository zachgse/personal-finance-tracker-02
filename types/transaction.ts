import type { Timestamp } from "firebase/firestore";

export const TRANSACTIONS_COLLECTION = "transactions";

export const TRANSACTION_TYPES = ["Saving", "Expense"] as const;

export type TransactionType = (typeof TRANSACTION_TYPES)[number];

// Single source of truth for categories; firestore.rules mirrors these lists.
export const CATEGORIES = {
  Saving: ["Salary", "Allowance", "Bonus", "Investment", "Other"],
  Expense: [
    "Clothing",
    "Food",
    "Transportation",
    "Entertainment",
    "Games",
    "Bills",
    "Other",
  ],
} as const satisfies Record<TransactionType, readonly string[]>;

export type TransactionCategory<T extends TransactionType = TransactionType> =
  (typeof CATEGORIES)[T][number];

/** type + category pair, discriminated by `type`. */
export type TypedCategory = {
  [T in TransactionType]: { type: T; category: TransactionCategory<T> };
}[TransactionType];

/** Document shape as stored in Firestore (`transactions/{autoId}`). */
export type TransactionDoc = TypedCategory & {
  amount: number;
  description: string;
  /** User-selected transaction date. */
  date: Timestamp;
  /** Set with serverTimestamp() on create. */
  createdAt: Timestamp;
};

/** Serializable shape passed from Server to Client Components. */
export type Transaction = TypedCategory & {
  id: string;
  amount: number;
  description: string;
  /** ISO 8601 string. */
  date: string;
  /** ISO 8601 string; null while a pending serverTimestamp is unresolved. */
  createdAt: string | null;
};
