import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { COMPANY } from "@/lib/company";
import { formatDate, formatINR, parseImages } from "@/lib/format";
import { ArchiveButton } from "@/components/ArchiveButton";
import { ExportPdfButton } from "@/components/ExportPdfButton";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const order = await prisma.purchaseOrder.findFirst({
    where: {
      OR: [{ id: params.id }, { poNumber: params.id }],
    },
    include: { supplier: true, items: true },
  });
  if (!order) notFound();

  const total = order.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="no-print mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[#8a7360]">Purchase order</p>
          <h1 className="text-2xl font-semibold text-[#2b2118]">{order.poNumber}</h1>
          <p className="text-sm text-[#8a7360]">
            {formatDate(order.purchaseDate)}
            {order.archived ? " · Archived" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ExportPdfButton />
          <Link
            href={`/orders/${order.id}/edit`}
            className="rounded-lg border border-[#e0d4c7] px-3 py-2 text-sm"
          >
            Edit
          </Link>
          <ArchiveButton orderId={order.id} archived={order.archived} />
        </div>
      </div>

      <header className="mb-6 hidden print:flex items-start justify-between gap-4 border-b border-neutral-300 pb-4">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={COMPANY.logoPath} alt={COMPANY.name} className="h-12 w-12 object-contain" />
          <div>
            <h1 className="text-xl font-bold">{COMPANY.name}</h1>
            <p className="text-sm text-neutral-600">Purchase Order</p>
          </div>
        </div>
        <div className="text-right text-sm">
          <div className="font-semibold text-lg">{order.poNumber}</div>
          <div>Date: {formatDate(order.purchaseDate)}</div>
          {order.deliveryDays != null && <div>Delivery: {order.deliveryDays} days</div>}
        </div>
      </header>

      <section className="mb-4 rounded-xl border border-[#e6ddd2] bg-white p-4 space-y-2 text-sm">
        <div><span className="text-[#8a7360]">Supplier:</span> {order.supplier.name}</div>
        {order.supplier.phone && (
          <div><span className="text-[#8a7360]">Phone:</span> {order.supplier.phone}</div>
        )}
        {order.supplier.gstNumber && (
          <div><span className="text-[#8a7360]">GST:</span> {order.supplier.gstNumber}</div>
        )}
        <div><span className="text-[#8a7360]">Purchased by:</span> {order.purchaserName}</div>
        {order.deliveryDays != null && (
          <div><span className="text-[#8a7360]">Delivery:</span> {order.deliveryDays} days</div>
        )}
        {order.notes && (
          <div><span className="text-[#8a7360]">Notes:</span> {order.notes}</div>
        )}
      </section>

      <section className="space-y-3">
        {order.items.map((item) => {
          const images = parseImages(item.images);
          return (
            <div key={item.id} className="rounded-xl border border-[#e6ddd2] bg-white p-4">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <div className="font-medium">{item.designNumber}</div>
                  <div className="text-sm text-[#8a7360]">
                    {item.category}
                    {item.description ? ` · ${item.description}` : ""}
                    {` · ${item.sets} set${item.sets === 1 ? "" : "s"}`}
                  </div>
                </div>
                <div className="text-right text-sm">
                  <div>
                    {item.quantity} × {formatINR(item.unitPrice)}
                  </div>
                  <div className="font-medium">{formatINR(item.quantity * item.unitPrice)}</div>
                </div>
              </div>
              {images.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {images.map((url) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={url}
                      src={url}
                      alt=""
                      className="h-20 w-20 rounded-md object-cover border border-[#e6ddd2]"
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <div className="mt-4 rounded-xl border border-[#e6ddd2] bg-[#fffaf5] p-4 text-lg font-semibold">
        Total: {formatINR(total)}
      </div>

      <section className="mt-8 hidden print:block text-sm text-neutral-700">
        <h2 className="mb-1 font-semibold text-neutral-900">Terms</h2>
        <p>{COMPANY.terms}</p>
        <div className="mt-10 grid gap-10 sm:grid-cols-2">
          <div>
            <div className="mb-12 border-b border-neutral-400" />
            <div>Authorized signature ({COMPANY.name})</div>
          </div>
          <div>
            <div className="mb-12 border-b border-neutral-400" />
            <div>Supplier acknowledgment</div>
          </div>
        </div>
      </section>
    </main>
  );
}
