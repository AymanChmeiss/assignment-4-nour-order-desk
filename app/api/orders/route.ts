import { NextResponse } from "next/server";
import { createOrder, listOrders } from "@/lib/orders-store";
import { validateCreate } from "@/lib/validation";

export async function GET() {
  return NextResponse.json(listOrders(), { status: 200 });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON in request body" },
      { status: 400 }
    );
  }

  const result = validateCreate(body);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const order = createOrder(result.data);
  return NextResponse.json(order, { status: 201 });
}