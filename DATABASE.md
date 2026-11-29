# Database

Firebase Cloud Firestore, accessed with the Firebase Client SDK. Shared types live in `types/transaction.ts`.

## Collection: `transactions`

Document IDs are Firestore auto-generated IDs (`addDoc`). The collection is created on the first write; an empty collection is a valid state.

| Field | Type | Required | Notes |
|---|---|---|---|
| `type` | string | yes | `"Saving"` or `"Expense"` |
| `category` | string | yes | Must belong to the selected `type` (see below) |
| `amount` | number | yes | `> 0` and `< 1e12` |
| `description` | string | yes | 1–200 characters |
| `date` | Timestamp | yes | User-selected transaction date |
| `createdAt` | Timestamp | yes | Set with `serverTimestamp()` on create; never changes afterwards |

No other fields are allowed. The document ID is not stored in the document; it is read from the snapshot (`Transaction.id`).

## Categories

Defined once in `CATEGORIES` (`types/transaction.ts`) and mirrored in `firestore.rules`. Change both together.

- **Saving:** Salary, Allowance, Bonus, Investment, Other
- **Expense:** Clothing, Food, Transportation, Entertainment, Games, Bills, Other

## Types

- `TransactionDoc`: stored shape (Timestamps).
- `Transaction`: serializable shape for Server to Client Components (`id`, `date` as ISO string, `createdAt` as ISO string or `null`).
- `type` and `category` form a discriminated union, so a category is checked against its type at compile time.

## Queries

| Use | Query | Index |
|---|---|---|
| Dashboard and transaction list | `query(collection(db, "transactions"), orderBy("date", "desc"))` | Automatic single-field index |

Both pages render that read on the server, then subscribe to the same query in the browser with `onSnapshot` (`subscribeToTransactions` in `lib/transactions.ts`), so new, edited and deleted records appear without a reload. Cached snapshots (`metadata.fromCache`) are ignored. Each subscription reads every document again, then one read per added or changed document.

Dashboard totals, category breakdown and recent items are derived from the same list. This reads every document and becomes costly as the collection grows. Upgrade path: aggregation queries (`getAggregateFromServer` with `sum`/`count`) for totals, and `limit` plus `startAfter` cursors for the list. Filtering by `type` or `category` combined with `orderBy("date")` will need composite indexes in `firestore.indexes.json`.

## Application contract

The app code must follow this exactly so the rules never reject a valid form submission.

### Create

```ts
await addDoc(collection(db, TRANSACTIONS_COLLECTION), {
  type, category, amount, description: description.trim(),
  date: Timestamp.fromDate(dateFromInput(dateStr)),
  createdAt: serverTimestamp(),
});
```

No other fields (no `id`, no `undefined` values). Do not write from `Transaction`; build the object from form values.

### Document ID (update and delete)

`id` is `Transaction.id`. It reaches the server from the client, so before calling `doc()` check that it is a non-empty string without `/`. Always address the document as `doc(db, TRANSACTIONS_COLLECTION, id)`.

### Update

```ts
await updateDoc(doc(db, TRANSACTIONS_COLLECTION, id), {
  type, category, amount, description: description.trim(),
  date: Timestamp.fromDate(dateFromInput(dateStr)),
});
```

- Validate the input with the same schema as create (see validation limits below).
- Write all five editable fields every time, so `type` and `category` always change together.
- `createdAt` is preserved by leaving it out: `updateDoc` only touches the listed fields. Never send `createdAt`, neither `serverTimestamp()` (rejected) nor a value rebuilt from the ISO string (millisecond precision, so it differs from the stored Timestamp and is rejected).
- No `id` or other extra fields, and no spreading of a `Transaction` object.
- Do not use `setDoc` for edits. Without `merge` it replaces the document and drops `createdAt`, which the rules reject.
- Prefill the date input with `transaction.date.slice(0, 10)` (the UTC calendar day), not today's date.
- The rules validate the whole resulting document. A document made outside these rules (console or Admin tools) with extra, missing or invalid fields rejects updates unless the write leaves it fully valid; extra fields or a missing `createdAt` cannot be fixed by the call above. It can still be deleted.
- Concurrent edits are not detected; the last write wins.

**Missing document:** `updateDoc` never creates a document. The promise rejects with a `FirebaseError`. Under these rules expect `permission-denied` (neither the create nor the update rule passes for a missing document); `not-found` is also possible and must be handled the same way. `permission-denied` can also mean invalid data, so do not map the code straight to "deleted". On either code, check existence (reads are allowed):

```ts
const ref = doc(db, TRANSACTIONS_COLLECTION, id);
try {
  await updateDoc(ref, data);
} catch (error) {
  if (
    error instanceof FirebaseError && // from "firebase/app"
    (error.code === "not-found" || error.code === "permission-denied") &&
    !(await getDoc(ref)).exists()
  ) {
    // report: this transaction no longer exists
  }
  throw error; // otherwise a real failure; never swallow it
}
```

Replace the comment with a `throw` of an app-level "not found" error (or an equivalent failure result).

### Delete

`deleteDoc` on a missing document **succeeds silently** under these rules (`allow delete: if true`), so it cannot report that the record was already gone. Delete inside a transaction instead:

```ts
const ref = doc(db, TRANSACTIONS_COLLECTION, id);
await runTransaction(db, async (tx) => {
  const snap = await tx.get(ref);
  if (!snap.exists()) {
    throw new Error("This transaction no longer exists.");
  }
  tx.delete(ref);
});
```

This costs one read plus one delete. A resolved promise means this call deleted the document. A rejection is either the missing-document error or a Firestore failure; surface both. Deletion is permanent (no soft delete or history).

### After update or delete

Totals and breakdowns are derived at read time, so no other documents need writing. The app must refetch or revalidate every view that shows transactions, including after a "no longer exists" result, because the displayed list is stale.

### Validation limits (Zod must mirror)

- `type`: one of `TRANSACTION_TYPES`.
- `category`: in `CATEGORIES[type]` (use `superRefine` or a discriminated union).
- `amount`: `z.number().finite().gt(0).lt(1e12)`. Coerce the input string to a number first.
- `description`: trim first, then `min(1)` and `max(200)`. Validate the trimmed value; the rules measure the stored string.
- `date`: required, valid `YYYY-MM-DD`.

### Date conversion

The HTML date input gives `"YYYY-MM-DD"`. Convert to noon UTC:

```ts
const [y, m, d] = dateStr.split("-").map(Number);
const date = new Date(Date.UTC(y, m - 1, d, 12));
```

Why: noon UTC stays on the same calendar day in every timezone from UTC-12 to UTC+11, and the day never shifts between browser and server. Local midnight would turn into the previous day when the Server Component runs in UTC. Always display dates with `timeZone: "UTC"` (for example `toLocaleDateString(undefined, { timeZone: "UTC" })`). To prefill the input, use the user's local today, formatted `YYYY-MM-DD`.

### Read

```ts
const snap = await getDocs(query(collection(db, TRANSACTIONS_COLLECTION), orderBy("date", "desc")));
const items: Transaction[] = snap.docs.map((s) => {
  const d = s.data() as TransactionDoc; // single allowed cast at the boundary
  return {
    id: s.id,
    type: d.type, category: d.category, // keep the TypedCategory union: spread `...d` fields or cast once
    amount: d.amount,
    description: d.description,
    date: d.date.toDate().toISOString(),
    createdAt: d.createdAt ? d.createdAt.toDate().toISOString() : null, // null for pending serverTimestamp
  } as Transaction;
});
```

An empty result is valid: render the empty state and show zero totals. Do not seed data. Do not swallow read errors.

Totals: `sum(amount)` per `type`; balance = savings - expenses; category breakdown groups by `type` + `category`; recent = first N items.

## Security Rules (`firestore.rules`)

| Operation on `transactions` | Rule |
|---|---|
| read | Allowed |
| create | Field, type, category, amount, description and date validation, and `createdAt == request.time` |
| update | Same validation on the resulting document, and `createdAt == resource.data.createdAt` |
| delete | Allowed without conditions |

All other paths are denied.

**Limitation:** the app has no authentication. Anyone with the project's public Firebase config can read, create, edit and delete all transactions. Validation limits the shape of written data, not who writes it, so a third party can overwrite or permanently erase every record. Unauthenticated update and delete were explicitly approved. The config is not a secret and gives no access control. Add Firebase Authentication and per-user rules before storing real data. App Check reduces abuse but does not replace authorization. Consider scheduled backups or point-in-time recovery if losing records matters.

Rule changes take effect only after deployment. Until then, the previously deployed rules apply and may reject edits and deletes.

## Deploy

```sh
firebase deploy --only firestore:rules,firestore:indexes
```

## Environment variables

Set in `.env.local` (git-ignored):

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
