import { NextResponse } from "next/server";
import { deleteOrder, getOrder, updateOrder } from "@/lib/orders-store";
import { validateUpdate } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

const notFound = () =>
  NextResponse.json({ error: "Order not found" }, { status: 404 });

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) return notFound();
  return NextResponse.json(order, { status: 200 });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id } = await params;

  if (!getOrder(id)) return notFound();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON in request body" },
      { status: 400 }
    );
  }

  const result = validateUpdate(body);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const updated = updateOrder(id, result.data);
  if (!updated) return notFound();
  return NextResponse.json(updated, { status: 200 });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!deleteOrder(id)) return notFound();
  return new NextResponse(null, { status: 204 });
}