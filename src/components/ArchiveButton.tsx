"use client";

import { useRouter } from "next/navigation";

export function ArchiveButton({
  orderId,
  archived,
}: {
  orderId: string;
  archived: boolean;
}) {
  const router = useRouter();

  async function toggle() {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ archived: !archived }),
    });
    if (res.ok) router.refresh();
  }

  return (
    <button
      onClick={toggle}
      className="rounded-lg border border-[#e0d4c7] px-3 py-2 text-sm text-[#5c4a3a]"
    >
      {archived ? "Restore" : "Archive"}
    </button>
  );
}
