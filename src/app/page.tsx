import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDate, formatINR } from "@/lib/format";
import { COMPANY } from "@/lib/company";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [orderCount, supplierCount, recent] = await Promise.all([
    prisma.purchaseOrder.count({ where: { archived: false } }),
    prisma.supplier.count(),
    prisma.purchaseOrder.findMany({
      where: { archived: false },
      include: { supplier: true, items: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-[#2b2118]">{COMPANY.name} Purchase</h1>
        <p className="mt-1 text-[#8a7360]">Create orders, keep history, export PDFs.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 mb-8">
        <div className="rounded-xl border border-[#e6ddd2] bg-white p-4">
          <div className="text-sm text-[#8a7360]">Active orders</div>
          <div className="mt-1 text-2xl font-semibold">{orderCount}</div>
        </div>
        <div className="rounded-xl border border-[#e6ddd2] bg-white p-4">
          <div className="text-sm text-[#8a7360]">Suppliers</div>
          <div className="mt-1 text-2xl font-semibold">{supplierCount}</div>
        </div>
        <Link
          href="/orders/new"
          className="rounded-xl bg-[#2b2118] p-4 text-white flex flex-col justify-center hover:bg-[#3d2f23]"
        >
          <div className="text-sm opacity-80">Quick action</div>
          <div className="mt-1 text-xl font-semibold">+ New purchase order</div>
        </Link>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-[#2b2118]">Recent orders</h2>
          <Link href="/orders" className="text-sm text-[#8a7360] hover:text-[#2b2118]">
            View all
          </Link>
        </div>
        <div className="space-y-2">
          {recent.length === 0 && (
            <p className="rounded-xl border border-dashed border-[#e6ddd2] p-6 text-[#8a7360]">
              No purchase orders yet. Create your first one.
            </p>
          )}
          {recent.map((order) => {
            const total = order.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
            return (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="block rounded-xl border border-[#e6ddd2] bg-white p-4 hover:border-[#cbb9a6]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-[#2b2118]">{order.poNumber}</div>
                    <div className="text-sm text-[#8a7360]">
                      {formatDate(order.purchaseDate)} · {order.supplier.name} ·{" "}
                      {order.items.length} product{order.items.length === 1 ? "" : "s"}
                    </div>
                  </div>
                  <div className="font-medium">{formatINR(total)}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
