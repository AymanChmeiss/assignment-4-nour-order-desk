"use client";

import { useEffect, useState } from "react";
import type { Order } from "@/lib/types";

export default function Home() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
  async function loadOrders() {
    try {
      const response = await fetch("/api/orders");
      if (!response.ok) {
        setStatus("error");
        return;
      }
      const data: Order[] = await response.json();
      setOrders(data);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }
  loadOrders();
}, [attempt]);

  return (
  <main className="p-8">
    <h1 className="text-2xl font-bold mb-4">Nour&apos;s Order Desk</h1>

    {status === "loading" && <p>Loading orders...</p>}

    {status === "error" && (
      <div>
        <p>Could not load orders.</p>
        <button
          onClick={() => {
            setStatus("loading");
            setAttempt((n) => n + 1);
          }}
          className="border px-3 py-1"
        >
          Try again
        </button>
      </div>
    )}

    {status === "ready" && orders.length === 0 && <p>No orders yet.</p>}

    {status === "ready" && orders.length > 0 && (
      <table className="w-full text-left">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Product</th>
            <th>Qty</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.customerName}</td>
              <td>{order.productName}</td>
              <td>{order.quantity}</td>
              <td>${order.total.toFixed(2)}</td>
              <td>{order.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </main>
);
}