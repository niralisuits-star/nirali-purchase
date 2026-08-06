"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

type Supplier = {
  id: string;
  name: string;
  contactPerson: string | null;
  phone: string | null;
  address: string | null;
  gstNumber: string | null;
  email: string | null;
  archived: boolean;
};

const blank = {
  name: "",
  contactPerson: "",
  phone: "",
  address: "",
  gstNumber: "",
  email: "",
};

export function SupplierManager({
  initialSuppliers,
  showArchived,
}: {
  initialSuppliers: Supplier[];
  showArchived: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch(editingId ? `/api/suppliers/${editingId}` : "/api/suppliers", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not save");
        return;
      }
      setForm(blank);
      setEditingId(null);
      router.refresh();
    } catch {
      setError("Could not save supplier");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(s: Supplier) {
    setEditingId(s.id);
    setForm({
      name: s.name,
      contactPerson: s.contactPerson || "",
      phone: s.phone || "",
      address: s.address || "",
      gstNumber: s.gstNumber || "",
      email: s.email || "",
    });
  }

  async function toggleArchive(s: Supplier) {
    setError("");
    try {
      const res = await fetch(`/api/suppliers/${s.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived: !s.archived }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not update supplier");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not update supplier");
    }
  }

  return (
    <>
      <form onSubmit={save} className="mb-8 rounded-xl border border-[#e6ddd2] bg-white p-4 space-y-3">
        <h2 className="font-medium">{editingId ? "Edit supplier" : "Add supplier"}</h2>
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
            <label key={key} className="block text-sm sm:col-span-1">
              <span className="text-[#5c4a3a]">{label}</span>
              <input
                value={form[key]}
                onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[#e0d4c7] px-3 py-2"
                required={key === "name"}
              />
            </label>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#2b2118] px-4 py-2 text-sm text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : editingId ? "Update" : "Save"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(blank);
              }}
              className="rounded-lg border border-[#e0d4c7] px-4 py-2 text-sm"
            >
              Cancel
            </button>
          )}
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
      </form>

      <div className="mb-3 flex gap-3 text-sm">
        <Link
          href="/suppliers"
          className={!showArchived ? "font-medium underline" : "text-[#8a7360]"}
        >
          Active
        </Link>
        <Link
          href="/suppliers?archived=1"
          className={showArchived ? "font-medium underline" : "text-[#8a7360]"}
        >
          Archived
        </Link>
      </div>

      <div className="space-y-2">
        {initialSuppliers.length === 0 && (
          <p className="text-[#8a7360]">No suppliers yet.</p>
        )}
        {initialSuppliers.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[#e6ddd2] bg-white p-4"
          >
            <div>
              <div className="font-medium">{s.name}</div>
              <div className="text-sm text-[#8a7360]">
                {[s.contactPerson, s.phone, s.gstNumber].filter(Boolean).join(" · ") ||
                  "No contact details"}
              </div>
              {s.address && <div className="text-sm text-[#8a7360]">{s.address}</div>}
            </div>
            <div className="flex gap-2">
              {!s.archived && (
                <button
                  type="button"
                  onClick={() => startEdit(s)}
                  className="rounded-lg border border-[#e0d4c7] px-3 py-1.5 text-sm"
                >
                  Edit
                </button>
              )}
              <button
                type="button"
                onClick={() => toggleArchive(s)}
                className="rounded-lg border border-[#e0d4c7] px-3 py-1.5 text-sm"
              >
                {s.archived ? "Restore" : "Archive"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
