"use client";

import { Pencil1Icon, TrashIcon } from "@radix-ui/react-icons";
import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import { deleteTransactionAction } from "@/app/actions";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import TransactionForm from "@/components/TransactionForm";
import type { Transaction } from "@/types/transaction";
import { formatCurrency, formatDate } from "@/utils/format";

const iconButtonClass =
  "cursor-pointer rounded-md p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black";

export default function TransactionActions({
  transaction,
}: {
  transaction: Transaction;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  // Held here, not in the modal, so reopening it cannot submit a second delete.
  const [deleting, setDeleting] = useState(false);
  const closeEdit = useCallback(() => setEditOpen(false), []);
  const closeDelete = useCallback(() => setDeleteOpen(false), []);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const result = await deleteTransactionAction(transaction.id);
      if (result.ok) {
        toast.success("Transaction deleted");
        closeDelete();
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Unexpected error. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="flex shrink-0 gap-1">
        <button
          type="button"
          aria-label={`Edit transaction: ${transaction.description}`}
          onClick={() => setEditOpen(true)}
          className={iconButtonClass}
        >
          <Pencil1Icon aria-hidden className="size-4" />
        </button>
        <button
          type="button"
          aria-label={`Delete transaction: ${transaction.description}`}
          onClick={() => setDeleteOpen(true)}
          className={iconButtonClass}
        >
          <TrashIcon aria-hidden className="size-4" />
        </button>
      </div>

      <Modal open={editOpen} title="Edit transaction" onClose={closeEdit}>
        <TransactionForm transaction={transaction} onSuccess={closeEdit} />
      </Modal>

      <Modal open={deleteOpen} title="Delete transaction" onClose={closeDelete}>
        <p className="text-sm text-neutral-600">
          This transaction will be permanently deleted.
        </p>
        <div className="mt-3 rounded-md border border-neutral-200 p-3">
          <p className="text-sm font-medium break-words">
            {transaction.description}
          </p>
          <p className="text-xs text-neutral-500">
            {transaction.category} · {transaction.type} ·{" "}
            {formatDate(transaction.date)}
          </p>
          <p className="mt-1 text-sm font-semibold">
            {formatCurrency(transaction.amount)}
          </p>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={closeDelete} disabled={deleting}>
            Cancel
          </Button>
          <Button onClick={handleDelete} loading={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </Modal>
    </>
  );
}
