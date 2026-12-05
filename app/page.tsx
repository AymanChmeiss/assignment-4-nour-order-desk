"use client";

import { useEffect, useState } from "react";
import type { Order } from "@/lib/types";

export default function Home() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    async function loadOrders() {
      const response = await fetch("/api/orders");
      const data: Order[] = await response.json();
      setOrders(data);
    }
    loadOrders();
  }, []);

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-4">Nour&apos;s Order Desk</h1>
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
    </main>
  );
}