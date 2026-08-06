"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatINR, todayInputValue } from "@/lib/format";

type Supplier = {
  id: string;
  name: string;
};

export type OrderItemForm = {
  designNumber: string;
  category: "Stitched" | "Unstitched";
  description: string;
  quantity: string;
  sets: string;
  unitPrice: string;
  images: string[];
};

type Props = {
  mode: "create" | "edit";
  orderId?: string;
  suppliers?: Supplier[];
  initial?: {
    purchaseDate: string;
    purchaserName: string;
    supplierId: string;
    deliveryDays: string;
    notes: string;
    items: OrderItemForm[];
  };
};

const emptyItem = (): OrderItemForm => ({
  designNumber: "",
  category: "Unstitched",
  description: "",
  quantity: "1",
  sets: "1",
  unitPrice: "",
  images: [],
});

export function OrderForm({ mode, orderId, suppliers: initialSuppliers = [], initial }: Props) {
  const router = useRouter();
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [purchaseDate, setPurchaseDate] = useState(initial?.purchaseDate || todayInputValue());
  const [purchaserName, setPurchaserName] = useState(initial?.purchaserName || "");
  const [supplierId, setSupplierId] = useState(initial?.supplierId || "");
  const [deliveryDays, setDeliveryDays] = useState(initial?.deliveryDays || "");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [items, setItems] = useState<OrderItemForm[]>(initial?.items || [emptyItem()]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [newSupplier, setNewSupplier] = useState({
    name: "",
    contactPerson: "",
    phone: "",
    address: "",
    gstNumber: "",
    email: "",
  });

  useEffect(() => {
    setSuppliers(initialSuppliers);
  }, [initialSuppliers]);

  useEffect(() => {
    if (initialSuppliers.length > 0) return;
    fetch("/api/suppliers")
      .then(async (r) => {
        const data = await r.json().catch(() => []);
        setSuppliers(Array.isArray(data) ? data : []);
      })
      .catch(() => setSuppliers([]));
  }, [initialSuppliers.length]);

  const total = useMemo(
    () =>
      items.reduce((sum, item) => {
        const q = Number(item.quantity) || 0;
        const p = Number(item.unitPrice) || 0;
        return sum + q * p;
      }, 0),
    [items]
  );

  function updateItem(index: number, patch: Partial<OrderItemForm>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  async function uploadImage(index: number, file: File) {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    if (!res.ok) {
      setError("Image upload failed");
      return;
    }
    const data = await res.json();
    updateItem(index, { images: [...items[index].images, data.url] });
  }

  async function createSupplier() {
    if (!newSupplier.name.trim()) return;
    const res = await fetch("/api/suppliers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newSupplier),
    });
    if (!res.ok) {
      setError("Could not save supplier");
      return;
    }
    const supplier = await res.json();
    setSuppliers((prev) => [...prev, supplier].sort((a, b) => a.name.localeCompare(b.name)));
    setSupplierId(supplier.id);
    setShowSupplierForm(false);
    setNewSupplier({
      name: "",
      contactPerson: "",
      phone: "",
      address: "",
      gstNumber: "",
      email: "",
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      purchaseDate,
      purchaserName,
      supplierId,
      deliveryDays,
      notes,
      items: items.map((item) => ({
        ...item,
        quantity: Number(item.quantity),
        sets: Number(item.sets),
        unitPrice: Number(item.unitPrice),
      })),
    };

    const res = await fetch(mode === "create" ? "/api/orders" : `/api/orders/${orderId}`, {
      method: mode === "create" ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not save order");
      return;
    }

    const order = await res.json();
    router.push(`/orders/${order.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="rounded-xl border border-[#e6ddd2] bg-white p-4 sm:p-5 space-y-4">
        <h2 className="font-semibold text-[#2b2118]">Order details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-[#5c4a3a]">Purchase date</span>
            <input
              type="date"
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
              required
            />
          </label>
          <label className="block text-sm">
            <span className="text-[#5c4a3a]">Purchased by</span>
            <input
              value={purchaserName}
              onChange={(e) => setPurchaserName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
              placeholder="Your name"
              required
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="text-[#5c4a3a]">Supplier</span>
            <div className="mt-1 flex gap-2">
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
                required
              >
                <option value="">Select supplier</option>
                {(Array.isArray(suppliers) ? suppliers : []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowSupplierForm((v) => !v)}
                className="whitespace-nowrap rounded-lg border border-[#e0d4c7] px-3 py-2 text-sm text-[#5c4a3a]"
              >
                + New
              </button>
            </div>
          </label>
          <label className="block text-sm">
            <span className="text-[#5c4a3a]">Delivery days</span>
            <input
              type="number"
              min="0"
              value={deliveryDays}
              onChange={(e) => setDeliveryDays(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
              placeholder="e.g. 15"
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="text-[#5c4a3a]">Notes</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
              rows={2}
            />
          </label>
        </div>

        {showSupplierForm && (
          <div className="rounded-lg bg-[#fffaf5] border border-[#e6ddd2] p-4 space-y-3">
            <h3 className="text-sm font-medium text-[#2b2118]">New supplier</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["name", "Name *"],
                  ["contactPerson", "Contact person"],
                  ["phone", "Phone"],
                  ["email", "Email"],
                  ["gstNumber", "GST / Tax number"],
                  ["address", "Address"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="block text-sm">
                  <span className="text-[#5c4a3a]">{label}</span>
                  <input
                    value={newSupplier[key]}
                    onChange={(e) =>
                      setNewSupplier((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
                  />
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={createSupplier}
              className="rounded-lg bg-[#2b2118] px-3 py-2 text-sm text-white"
            >
              Save supplier
            </button>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-[#2b2118]">Products</h2>
          <button
            type="button"
            onClick={() => setItems((prev) => [...prev, emptyItem()])}
            className="rounded-lg border border-[#e0d4c7] px-3 py-1.5 text-sm text-[#5c4a3a]"
          >
            + Add product
          </button>
        </div>

        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-xl border border-[#e6ddd2] bg-white p-4 sm:p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-[#8a7360]">Product {index + 1}</h3>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== index))}
                  className="text-sm text-red-700"
                >
                  Remove
                </button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="text-[#5c4a3a]">Design number</span>
                <input
                  value={item.designNumber}
                  onChange={(e) => updateItem(index, { designNumber: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
                  required
                />
              </label>
              <label className="block text-sm">
                <span className="text-[#5c4a3a]">Category</span>
                <select
                  value={item.category}
                  onChange={(e) =>
                    updateItem(index, {
                      category: e.target.value as "Stitched" | "Unstitched",
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
                >
                  <option value="Stitched">Stitched</option>
                  <option value="Unstitched">Unstitched</option>
                </select>
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="text-[#5c4a3a]">Description</span>
                <input
                  value={item.description}
                  onChange={(e) => updateItem(index, { description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                <span className="text-[#5c4a3a]">Quantity</span>
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, { quantity: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
                  required
                />
              </label>
              <label className="block text-sm">
                <span className="text-[#5c4a3a]">Sets</span>
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={item.sets}
                  onChange={(e) => updateItem(index, { sets: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
                  required
                />
              </label>
              <label className="block text-sm">
                <span className="text-[#5c4a3a]">Unit price (₹)</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={item.unitPrice}
                  onChange={(e) => updateItem(index, { unitPrice: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
                  required
                />
              </label>
            </div>
            <div>
              <div className="text-sm text-[#5c4a3a] mb-2">Images</div>
              <div className="flex flex-wrap gap-2 mb-2">
                {item.images.map((url) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={url}
                    src={url}
                    alt=""
                    className="h-16 w-16 rounded-md object-cover border border-[#e6ddd2]"
                  />
                ))}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadImage(index, file);
                  e.target.value = "";
                }}
                className="text-sm"
              />
              <div className="mt-2 text-sm text-[#8a7360]">
                Line total: {formatINR((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0))}
              </div>
            </div>
          </div>
        ))}
      </section>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#e6ddd2] bg-[#fffaf5] p-4">
        <div className="text-lg font-semibold text-[#2b2118]">
          Order total: {formatINR(total)}
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[#2b2118] px-5 py-2.5 text-white disabled:opacity-60"
        >
          {saving ? "Saving…" : mode === "create" ? "Save purchase order" : "Update order"}
        </button>
      </div>
      {error && <p className="text-sm text-red-700">{error}</p>}
    </form>
  );
}
