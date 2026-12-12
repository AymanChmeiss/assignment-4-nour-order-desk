"use client";

import { useEffect, useState } from "react";
import type { Order } from "@/lib/types";

export default function Home() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [attempt, setAttempt] = useState(0);
const totalOrders = orders.length;
const pendingOrders = orders.filter((o) => o.status === "Pending").length;
const deliveredOrders = orders.filter((o) => o.status === "Delivered").length;
const [selectedId, setSelectedId] = useState<string | null>(null);
const [confirmingDelete, setConfirmingDelete] = useState(false);
const selectedOrder = orders.find((o) => o.id === selectedId);
const [isSubmitting, setIsSubmitting] = useState(false);
const [formError, setFormError] = useState("");
const [form, setForm] = useState({
  customerName: "",
  phone: "",
  productName: "",
  quantity: "1",
  unitPrice: "",
});
function updateField(name: string, value: string) {
  setForm((prev) => ({ ...prev, [name]: value }));
}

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
 async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setFormError("");
  setIsSubmitting(true);

  const payload = {
    customerName: form.customerName,
    phone: form.phone,
    productName: form.productName,
    quantity: Number(form.quantity),
    unitPrice: Number(form.unitPrice),
  };

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const data = await response.json();
      setFormError(data.error ?? "Could not save the order.");
      return;
    }

    const created: Order = await response.json();
    setOrders((prev) => [...prev, created]);
    setForm({
      customerName: "",
      phone: "",
      productName: "",
      quantity: "1",
      unitPrice: "",
    });
  } catch {
    setFormError("Could not reach the server. Please try again.");
  } finally {
    setIsSubmitting(false);
  }
}
async function updateOrderField(
  id: string,
  changes: { status?: string; quantity?: number }
) {
  setFormError("");
  try {
    const response = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes),
    });

    if (!response.ok) {
      const data = await response.json();
      setFormError(data.error ?? "Could not update the order.");
      return;
    }

    const updated: Order = await response.json();
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
  } catch {
    setFormError("Could not reach the server. Please try again.");
  }
}
 async function deleteOrder(id: string) {
  try {
    const response = await fetch(`/api/orders/${id}`, { method: "DELETE" });

    if (!response.ok) {
      const data = await response.json();
      setFormError(data.error ?? "Could not delete the order.");
      return;
    }

    // 204: الجسم فارغ، لا نستدعي response.json()
    setOrders((prev) => prev.filter((o) => o.id !== id));
    setSelectedId(null);
    setConfirmingDelete(false);
  } catch {
    setFormError("Could not reach the server. Please try again.");
  }
}

  return (
  <main className="p-8">
    <h1 className="text-2xl font-bold mb-4">Nour&apos;s Order Desk</h1>
    <div className="grid grid-cols-3 gap-4 mb-6">
  <div className="border p-4">
    <p className="text-sm">Total orders</p>
    <p className="text-2xl font-bold">{totalOrders}</p>
  </div>
  <div className="border p-4">
    <p className="text-sm">Pending</p>
    <p className="text-2xl font-bold">{pendingOrders}</p>
  </div>
  <div className="border p-4">
    <p className="text-sm">Delivered</p>
    <p className="text-2xl font-bold">{deliveredOrders}</p>
  </div>
</div>

<form onSubmit={handleSubmit} className="border p-4 mb-6 grid gap-3 max-w-md">
  <h2 className="text-lg font-bold">Add order</h2>

  <label className="grid gap-1">
    Customer name
    <input
      className="border px-2 py-1"
      value={form.customerName}
      onChange={(e) => updateField("customerName", e.target.value)}
    />
  </label>

  <label className="grid gap-1">
    Phone
    <input
      className="border px-2 py-1"
      value={form.phone}
      onChange={(e) => updateField("phone", e.target.value)}
    />
  </label>

  <label className="grid gap-1">
    Product
    <input
      className="border px-2 py-1"
      value={form.productName}
      onChange={(e) => updateField("productName", e.target.value)}
    />
  </label>

  <label className="grid gap-1">
    Quantity
    <input
      className="border px-2 py-1"
      value={form.quantity}
      onChange={(e) => updateField("quantity", e.target.value)}
    />
  </label>

  <label className="grid gap-1">
    Unit price (USD)
    <input
      className="border px-2 py-1"
      value={form.unitPrice}
      onChange={(e) => updateField("unitPrice", e.target.value)}
    />
  </label>
  {formError && (
  <p role="alert" className="text-red-700 font-medium">
    {formError}
  </p>
)}
<button
  type="submit"
  disabled={isSubmitting}
  className="border px-3 py-1"
>
  {isSubmitting ? "Saving..." : "Add order"}
</button>
</form>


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
      <div className="overflow-x-auto">

      <table className="w-full text-left">
       <thead>
  <tr>
    <th className="px-2">Customer</th>
    <th className="px-2">Product</th>
    <th className="px-2">Qty</th>
    <th className="px-2">Total</th>
    <th className="px-2">Status</th>
  </tr>
</thead>
        <tbody>
          {orders.map((order) => (
            <tr
  key={order.id}
  onClick={() => setSelectedId(order.id)}
  onKeyDown={(e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelectedId(order.id);
    }
  }}
  tabIndex={0}
  aria-label={`View order for ${order.customerName}`}
  className="cursor-pointer focus:outline focus:outline-2"
>
              <td className="px-2">{order.customerName}</td>
              <td className="px-2">{order.productName}</td>
              <td className="px-2">{order.quantity}</td>
              <td className="px-2">${order.total.toFixed(2)}</td>
              <td className="px-2">{order.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    )}
    {selectedOrder && (
  <section className="border p-4 mt-6 max-w-md">
    <h2 className="text-lg font-bold mb-2">Order details</h2>
    <p>Customer: {selectedOrder.customerName}</p>
    <p>Phone: {selectedOrder.phone}</p>
    <p>Product: {selectedOrder.productName}</p>
    <label className="grid gap-1 mt-2">
  Quantity
  <input
    type="number"
    min={1}
    step={1}
    className="border px-2 py-1"
    defaultValue={selectedOrder.quantity}
    key={selectedOrder.id + "-" + selectedOrder.quantity}
    onBlur={(e) => {
      const value = Number(e.target.value);
      if (value !== selectedOrder.quantity) {
        updateOrderField(selectedOrder.id, { quantity: value });
      }
    }}
  />
</label>
    <p>Unit price: ${selectedOrder.unitPrice.toFixed(2)}</p>
    <p>Total: ${selectedOrder.total.toFixed(2)}</p>
    <label className="grid gap-1 mt-2">
  Status
  <select
    className="border px-2 py-1"
    value={selectedOrder.status}
    onChange={(e) => updateOrderField(selectedOrder.id, { status: e.target.value })}
  >
    <option value="Pending">Pending</option>
    <option value="Preparing">Preparing</option>
    <option value="Delivered">Delivered</option>
  </select>
</label>
 {!confirmingDelete ? (
  <button
    onClick={() => setConfirmingDelete(true)}
    className="border px-3 py-1 mt-3 mr-2"
  >
    Delete
  </button>
) : (
  <div role="alert" className="mt-3">
    <p>Delete this order? This cannot be undone.</p>
    <button
      onClick={() => deleteOrder(selectedOrder.id)}
      className="border px-3 py-1 mr-2"
    >
      Yes, delete
    </button>
    <button
      onClick={() => setConfirmingDelete(false)}
      className="border px-3 py-1"
    >
      Cancel
    </button>
  </div>
  
)}
    <button
      onClick={() => setSelectedId(null)}
      className="border px-3 py-1 mt-3"
    >
      Close
    </button>
  </section>
)}
  </main>
);
}