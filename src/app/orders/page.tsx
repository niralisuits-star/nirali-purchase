import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDate, formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: { q?: string; category?: string; archived?: string; from?: string; to?: string };
}) {
  const q = searchParams.q?.trim() || "";
  const category = searchParams.category || "";
  const archived = searchParams.archived === "1";
  const from = searchParams.from;
  const to = searchParams.to;

  const orders = await prisma.purchaseOrder.findMany({
    where: {
      archived,
      ...(from || to
        ? {
            purchaseDate: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(`${to}T23:59:59`) } : {}),
            },
          }
        : {}),
      ...(q
        ? {
            OR: [
              { poNumber: { contains: q } },
              { purchaserName: { contains: q } },
              { supplier: { name: { contains: q } } },
              { items: { some: { designNumber: { contains: q } } } },
            ],
          }
        : {}),
      ...(category ? { items: { some: { category } } } : {}),
    },
    include: { supplier: true, items: true },
    orderBy: { purchaseDate: "desc" },
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#2b2118]">
            {archived ? "Archived orders" : "Purchase history"}
          </h1>
          <p className="text-sm text-[#8a7360]">{orders.length} record(s)</p>
        </div>
        {!archived && (
          <Link
            href="/orders/new"
            className="rounded-lg bg-[#2b2118] px-4 py-2 text-sm text-white"
          >
            + New order
          </Link>
        )}
      </div>

      <form className="mb-6 grid gap-3 rounded-xl border border-[#e6ddd2] bg-white p-4 sm:grid-cols-5">
        {archived && <input type="hidden" name="archived" value="1" />}
        <input
          name="q"
          defaultValue={q}
          placeholder="Search ID, supplier, design…"
          className="rounded-lg border border-[#e0d4c7] px-3 py-2 sm:col-span-2"
        />
        <select
          name="category"
          defaultValue={category}
          className="rounded-lg border border-[#e0d4c7] px-3 py-2"
        >
          <option value="">All categories</option>
          <option value="Stitched">Stitched</option>
          <option value="Unstitched">Unstitched</option>
        </select>
        <input
          type="date"
          name="from"
          defaultValue={from}
          className="rounded-lg border border-[#e0d4c7] px-3 py-2"
        />
        <button type="submit" className="rounded-lg bg-[#f3e8dc] px-3 py-2 text-[#5c4a3a]">
          Filter
        </button>
      </form>

      <div className="space-y-2">
        {orders.length === 0 && (
          <p className="rounded-xl border border-dashed border-[#e6ddd2] p-6 text-[#8a7360]">
            No orders found.
          </p>
        )}
        {orders.map((order) => {
          const total = order.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
          return (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block rounded-xl border border-[#e6ddd2] bg-white p-4 hover:border-[#cbb9a6]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-medium">{order.poNumber}</div>
                  <div className="text-sm text-[#8a7360]">
                    {formatDate(order.purchaseDate)} · {order.supplier.name} ·{" "}
                    {order.purchaserName} · {order.items.length} item(s)
                  </div>
                </div>
                <div className="font-medium">{formatINR(total)}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
