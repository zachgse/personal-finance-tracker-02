"use client";

import clsx from "clsx";
import { useForm, useWatch, type FieldErrors, type Resolver } from "react-hook-form";
import { toast } from "react-toastify";
import { createTransactionAction } from "@/app/actions";
import Button from "@/components/Button";
import { CATEGORIES, TRANSACTION_TYPES } from "@/types/transaction";
import { todayInputValue } from "@/utils/format";
import {
  transactionFormSchema,
  type TransactionFormInput,
  type TransactionFormOutput,
} from "@/utils/transactionSchema";

const FIELDS = ["type", "category", "amount", "description", "date"] as const;

// @hookform/resolvers is not installed: map Zod issues to field errors.
const resolver: Resolver<
  TransactionFormInput,
  unknown,
  TransactionFormOutput
> = async (values) => {
  const result = transactionFormSchema.safeParse(values);
  if (result.success) return { values: result.data, errors: {} };
  const errors: FieldErrors<TransactionFormInput> = {};
  for (const issue of result.error.issues) {
    const field = FIELDS.find((f) => f === issue.path[0]);
    if (field && !errors[field]) {
      errors[field] = { type: issue.code, message: issue.message };
    }
  }
  return { values: {}, errors };
};

const inputClass = (invalid: boolean) =>
  clsx(
    "w-full rounded-md border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black",
    invalid ? "border-red-500" : "border-neutral-300",
  );

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-red-500">{message}</p> : null;
}

export default function TransactionForm({ onSuccess }: { onSuccess: () => void }) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormInput, unknown, TransactionFormOutput>({
    resolver,
    defaultValues: {
      type: "Expense",
      category: "",
      amount: "",
      description: "",
      date: todayInputValue(),
    },
  });
  const type = useWatch({ control, name: "type" });

  const onSubmit = async () => {
    try {
      // Send raw form values; the server action re-validates them.
      const result = await createTransactionAction(getValues());
      if (result.ok) {
        toast.success("Transaction created");
        onSuccess();
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Unexpected error. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div>
        <label htmlFor="type" className="mb-1 block text-sm font-medium">
          Type
        </label>
        <select
          id="type"
          className={inputClass(!!errors.type)}
          {...register("type", {
            onChange: () => setValue("category", ""),
          })}
        >
          {TRANSACTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <FieldError message={errors.type?.message} />
      </div>

      <div>
        <label htmlFor="category" className="mb-1 block text-sm font-medium">
          Category
        </label>
        <select
          id="category"
          className={inputClass(!!errors.category)}
          {...register("category")}
        >
          <option value="">Select a category</option>
          {CATEGORIES[type].map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <FieldError message={errors.category?.message} />
      </div>

      <div>
        <label htmlFor="amount" className="mb-1 block text-sm font-medium">
          Amount
        </label>
        <input
          id="amount"
          type="text"
          inputMode="decimal"
          placeholder="0.00"
          className={inputClass(!!errors.amount)}
          {...register("amount")}
        />
        <FieldError message={errors.amount?.message} />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">
          Description
        </label>
        <input
          id="description"
          type="text"
          className={inputClass(!!errors.description)}
          {...register("description")}
        />
        <FieldError message={errors.description?.message} />
      </div>

      <div>
        <label htmlFor="date" className="mb-1 block text-sm font-medium">
          Date
        </label>
        <input
          id="date"
          type="date"
          className={inputClass(!!errors.date)}
          {...register("date")}
        />
        <FieldError message={errors.date?.message} />
      </div>

      <Button type="submit" loading={isSubmitting} className="w-full">
        {isSubmitting ? "Saving..." : "Add transaction"}
      </Button>
    </form>
  );
}
