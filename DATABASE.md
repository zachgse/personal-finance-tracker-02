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
| `createdAt` | Timestamp | yes | Set with `serverTimestamp()` on create |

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

Dashboard totals, category breakdown and recent items are derived from that one read. This reads every document and becomes costly as the collection grows. Upgrade path: aggregation queries (`getAggregateFromServer` with `sum`/`count`) for totals, and `limit` plus `startAfter` cursors for the list. Filtering by `type` or `category` combined with `orderBy("date")` will need composite indexes in `firestore.indexes.json`.

## Application contract

The app code must follow this exactly so the rules never reject a valid form submission.

### Write

```ts
await addDoc(collection(db, TRANSACTIONS_COLLECTION), {
  type, category, amount, description: description.trim(),
  date: Timestamp.fromDate(dateFromInput(dateStr)),
  createdAt: serverTimestamp(),
});
```

No other fields (no `id`, no `undefined` values). Do not write from `Transaction`; build the object from form values.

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

- `transactions`: read allowed; create allowed only when the document passes field, type, category, amount, description and date validation and `createdAt == request.time`; update and delete denied.
- All other paths are denied.

**Limitation:** the app has no authentication. Anyone with the project's public Firebase config can read all transactions and create valid ones. The config is not a secret and gives no access control. Add Firebase Authentication and per-user rules before storing real data. App Check reduces abuse but does not replace authorization.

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
