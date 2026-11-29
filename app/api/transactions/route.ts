import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createTransaction } from "@/lib/transactions";
import { transactionFormSchema } from "@/utils/transactionSchema";

/** Rejects every request when API_KEY is unset. Never log or return the key. */
function isAuthorized(request: Request): boolean {
  const key = process.env.API_KEY;
  if (!key) {
    console.error("POST /api/transactions rejected: API_KEY is not set");
    return false;
  }
  const expected = Buffer.from(`Bearer ${key}`);
  const received = Buffer.from(request.headers.get("authorization") ?? "");
  // timingSafeEqual throws on buffers of different lengths.
  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
}

/** The shared schema expects the form's string amount; also accept a number. */
function withStringAmount(body: unknown): unknown {
  if (
    typeof body === "object" &&
    body !== null &&
    "amount" in body &&
    typeof body.amount === "number"
  ) {
    return { ...body, amount: String(body.amount) };
  }
  return body;
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "WWW-Authenticate": "Bearer" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = transactionFormSchema.safeParse(withStringAmount(body));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return Response.json(
      {
        error: issue?.message ?? "Invalid input",
        field: issue?.path.join(".") || undefined,
      },
      { status: 400 },
    );
  }

  let id: string;
  try {
    id = await createTransaction(parsed.data);
  } catch (error) {
    console.error("POST /api/transactions failed:", error);
    return Response.json(
      { error: "Failed to create transaction" },
      { status: 500 },
    );
  }

  revalidatePath("/");
  revalidatePath("/transactions");
  return Response.json({ id }, { status: 201 });
}
