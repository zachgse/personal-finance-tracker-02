"use client";

import { useCallback, useState } from "react";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import TransactionForm from "@/components/TransactionForm";

export default function AddTransaction() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Add transaction</Button>
      <Modal open={open} title="Add transaction" onClose={close}>
        <TransactionForm onSuccess={close} />
      </Modal>
    </>
  );
}
