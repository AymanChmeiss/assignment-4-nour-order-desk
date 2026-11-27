import { ORDER_STATUSES, type OrderStatus } from "./types";

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

type CreateInput = {
  customerName: string;
  phone: string;
  productName: string;
  quantity: number;
  unitPrice: number;
};

type UpdateInput = Partial<CreateInput & { status: OrderStatus }>;

const EDITABLE_FIELDS = [
  "customerName",
  "phone",
  "productName",
  "quantity",
  "unitPrice",
  "status",
] as const;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Each validator returns an error message, or null when the value is fine.
function checkText(value: unknown, label: string): string | null {
  if (typeof value !== "string" || value.trim() === "") {
    return `${label} is required and cannot be blank`;
  }
  return null;
}

function checkQuantity(value: unknown): string | null {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) {
    return "Quantity must be a positive integer";
  }
  return null;
}

function checkUnitPrice(value: unknown): string | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return "Unit price must be a number of 0 or more";
  }
  // At most two decimal places, checked in cents to avoid float noise.
  if (Math.abs(value * 100 - Math.round(value * 100)) > 1e-9) {
    return "Unit price can have at most two decimal places";
  }
  return null;
}

function checkStatus(value: unknown): string | null {
  if (!ORDER_STATUSES.includes(value as OrderStatus)) {
    return `Status must be one of: ${ORDER_STATUSES.join(", ")}`;
  }
  return null;
}

export function validateCreate(body: unknown): ValidationResult<CreateInput> {
  if (!isPlainObject(body)) {
    return { ok: false, error: "Request body must be a JSON object" };
  }

  const error =
    checkText(body.customerName, "Customer name") ??
    checkText(body.phone, "Phone") ??
    checkText(body.productName, "Product name") ??
    checkQuantity(body.quantity) ??
    checkUnitPrice(body.unitPrice);

  if (error) return { ok: false, error };

  return {
    ok: true,
    data: {
      customerName: (body.customerName as string).trim(),
      phone: (body.phone as string).trim(),
      productName: (body.productName as string).trim(),
      quantity: body.quantity as number,
      unitPrice: body.unitPrice as number,
    },
  };
}

export function validateUpdate(body: unknown): ValidationResult<UpdateInput> {
  if (!isPlainObject(body)) {
    return { ok: false, error: "Request body must be a JSON object" };
  }

  // Allowlist: copy only editable fields. id and total are ignored on purpose.
  const data: Record<string, unknown> = {};
  for (const field of EDITABLE_FIELDS) {
    if (field in body) data[field] = body[field];
  }

  if (Object.keys(data).length === 0) {
    return { ok: false, error: "Provide at least one editable field to update" };
  }

  const error =
    ("customerName" in data ? checkText(data.customerName, "Customer name") : null) ??
    ("phone" in data ? checkText(data.phone, "Phone") : null) ??
    ("productName" in data ? checkText(data.productName, "Product name") : null) ??
    ("quantity" in data ? checkQuantity(data.quantity) : null) ??
    ("unitPrice" in data ? checkUnitPrice(data.unitPrice) : null) ??
    ("status" in data ? checkStatus(data.status) : null);

  if (error) return { ok: false, error };

  for (const field of ["customerName", "phone", "productName"] as const) {
    if (field in data) data[field] = (data[field] as string).trim();
  }

  return { ok: true, data: data as UpdateInput };
}