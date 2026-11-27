import { randomUUID } from "node:crypto";
import type { Order } from "./types";

// Keep one shared array on globalThis so every Route Handler sees the same data,
// even when Next.js dev mode reloads modules.
const globalForOrders = globalThis as unknown as { __orders?: Order[] };

if (!globalForOrders.__orders) {
  globalForOrders.__orders = [
    {
      id: randomUUID(),
      customerName: "Layla Haddad",
      phone: "DEMO-001",
      productName: "Vanilla Candle",
      quantity: 3,
      unitPrice: 8,
      total: 24,
      status: "Pending",
    },
    {
      id: randomUUID(),
      customerName: "Omar Khoury",
      phone: "DEMO-002",
      productName: "Cedar Candle",
      quantity: 2,
      unitPrice: 10,
      total: 20,
      status: "Preparing",
    },
    {
      id: randomUUID(),
      customerName: "Rima Saab",
      phone: "DEMO-003",
      productName: "Mini Gift Candle",
      quantity: 5,
      unitPrice: 6,
      total: 30,
      status: "Delivered",
    },
  ];
}

const orders = globalForOrders.__orders;

export function calculateTotal(quantity: number, unitPrice: number): number {
  // Work in cents to avoid floating-point surprises (e.g. 0.1 * 3).
  return (Math.round(unitPrice * 100) * quantity) / 100;
}

export function listOrders(): Order[] {
  return orders;
}

export function getOrder(id: string): Order | undefined {
  return orders.find((o) => o.id === id);
}

export function createOrder(data: Omit<Order, "id" | "total" | "status">): Order {
  const order: Order = {
    ...data,
    id: randomUUID(),
    total: calculateTotal(data.quantity, data.unitPrice),
    status: "Pending",
  };
  orders.push(order);
  return order;
}

export function updateOrder(
  id: string,
  changes: Partial<Omit<Order, "id" | "total">>
): Order | undefined {
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return undefined;

  const updated: Order = { ...orders[index], ...changes };
  updated.total = calculateTotal(updated.quantity, updated.unitPrice);
  orders[index] = updated;
  return updated;
}

export function deleteOrder(id: string): boolean {
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return false;
  orders.splice(index, 1);
  return true;
}