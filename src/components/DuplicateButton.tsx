"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DuplicateButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function duplicate() {
    setLoading(true);
    const res = await fetch(`/api/orders/${orderId}`);
    if (!res.ok) {
      setLoading(false);
      return;
    }
    const order = await res.json();
    const create = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        purchaseDate: new Date().toISOString().slice(0, 10),
        purchaserName: order.purchaserName,
        supplierId: order.supplierId,
        deliveryDays: order.deliveryDays ?? "",
        notes: order.notes || "",
        items: order.items.map((item: {
          designNumber: string;
          category: string;
          description: string | null;
          quantity: number;
          sets: number;
          unitPrice: number;
          images: string;
        }) => ({
          designNumber: item.designNumber,
          category: item.category,
          description: item.description || "",
          quantity: item.quantity,
          sets: item.sets ?? 1,
          unitPrice: item.unitPrice,
          images: JSON.parse(item.images || "[]"),
        })),
      }),
    });
    setLoading(false);
    if (!create.ok) return;
    const created = await create.json();
    router.push(`/orders/${created.id}/edit`);
    router.refresh();
  }

  return (
    <button
      onClick={duplicate}
      disabled={loading}
      className="rounded-lg border border-[#e0d4c7] px-3 py-2 text-sm text-[#5c4a3a] disabled:opacity-60"
    >
      {loading ? "Copying…" : "Duplicate"}
    </button>
  );
}
