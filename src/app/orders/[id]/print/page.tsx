import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { COMPANY } from "@/lib/company";
import { formatDate, formatINR, parseImages } from "@/lib/format";
import { PrintActions } from "@/components/PrintActions";

export const dynamic = "force-dynamic";

export default async function PrintOrderPage({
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
    <main className="mx-auto max-w-3xl bg-white px-6 py-8 text-[#111]">
      <PrintActions />

      <header className="mb-8 flex items-start justify-between gap-4 border-b border-neutral-300 pb-6">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={COMPANY.logoPath} alt={COMPANY.name} className="h-14 w-14 object-contain" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{COMPANY.name}</h1>
            <p className="text-sm text-neutral-600">Purchase Order</p>
            {COMPANY.address && <p className="text-sm text-neutral-600">{COMPANY.address}</p>}
            {(COMPANY.phone || COMPANY.email) && (
              <p className="text-sm text-neutral-600">
                {[COMPANY.phone, COMPANY.email].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
        </div>
        <div className="text-right text-sm">
          <div className="font-semibold text-lg">{order.poNumber}</div>
          <div>Date: {formatDate(order.purchaseDate)}</div>
          {order.deliveryDays != null && <div>Delivery: {order.deliveryDays} days</div>}
        </div>
      </header>

      <section className="mb-6 grid gap-4 sm:grid-cols-2 text-sm">
        <div>
          <h2 className="mb-1 font-semibold">Supplier</h2>
          <p>{order.supplier.name}</p>
          {order.supplier.contactPerson && <p>{order.supplier.contactPerson}</p>}
          {order.supplier.phone && <p>{order.supplier.phone}</p>}
          {order.supplier.address && <p>{order.supplier.address}</p>}
          {order.supplier.gstNumber && <p>GST: {order.supplier.gstNumber}</p>}
        </div>
        <div>
          <h2 className="mb-1 font-semibold">Order info</h2>
          <p>Purchased by: {order.purchaserName}</p>
          {order.notes && <p>Notes: {order.notes}</p>}
        </div>
      </section>

      <table className="mb-6 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b-2 border-neutral-800 text-left">
            <th className="py-2 pr-2">Design #</th>
            <th className="py-2 pr-2">Category</th>
            <th className="py-2 pr-2">Description</th>
            <th className="py-2 pr-2 text-right">Qty</th>
            <th className="py-2 pr-2 text-right">Sets</th>
            <th className="py-2 pr-2 text-right">Unit</th>
            <th className="py-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => {
            const images = parseImages(item.images);
            return (
              <tr key={item.id} className="border-b border-neutral-200 align-top">
                <td className="py-3 pr-2">
                  <div className="font-medium">{item.designNumber}</div>
                  {images[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={images[0]}
                      alt=""
                      className="mt-2 h-14 w-14 object-cover border border-neutral-200"
                    />
                  )}
                </td>
                <td className="py-3 pr-2">{item.category}</td>
                <td className="py-3 pr-2">{item.description || "—"}</td>
                <td className="py-3 pr-2 text-right">{item.quantity}</td>
                <td className="py-3 pr-2 text-right">{item.sets}</td>
                <td className="py-3 pr-2 text-right">{formatINR(item.unitPrice)}</td>
                <td className="py-3 text-right">
                  {formatINR(item.quantity * item.unitPrice)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="mb-8 flex justify-end">
        <div className="text-right">
          <div className="text-sm text-neutral-600">Order total</div>
          <div className="text-xl font-bold">{formatINR(total)}</div>
        </div>
      </div>

      <section className="mb-10 text-sm text-neutral-700">
        <h2 className="mb-1 font-semibold text-neutral-900">Terms</h2>
        <p>{COMPANY.terms}</p>
      </section>

      <section className="grid gap-10 sm:grid-cols-2 text-sm pt-8">
        <div>
          <div className="mb-12 border-b border-neutral-400" />
          <div>Authorized signature ({COMPANY.name})</div>
        </div>
        <div>
          <div className="mb-12 border-b border-neutral-400" />
          <div>Supplier acknowledgment</div>
        </div>
      </section>
    </main>
  );
}
