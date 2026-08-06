import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { OrderForm, OrderItemForm } from "@/components/OrderForm";
import { parseImages } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function EditOrderPage({
  params,
}: {
  params: { id: string };
}) {
  const order = await prisma.purchaseOrder.findUnique({
    where: { id: params.id },
    include: { items: true },
  });
  if (!order) notFound();

  const suppliers = await prisma.supplier.findMany({
    where: {
      OR: [{ archived: false }, { id: order.supplierId }],
    },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const items: OrderItemForm[] = order.items.map((item) => ({
    designNumber: item.designNumber,
    category: item.category as "Stitched" | "Unstitched",
    description: item.description || "",
    quantity: String(item.quantity),
    sets: String(item.sets ?? 1),
    unitPrice: String(item.unitPrice),
    images: parseImages(item.images),
  }));

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-semibold text-[#2b2118]">Edit order</h1>
      <p className="mb-6 text-sm text-[#8a7360]">
        {order.poNumber} (ID stays the same)
      </p>
      <OrderForm
        mode="edit"
        orderId={order.id}
        suppliers={suppliers}
        initial={{
          purchaseDate: order.purchaseDate.toISOString().slice(0, 10),
          purchaserName: order.purchaserName,
          supplierId: order.supplierId,
          deliveryDays: order.deliveryDays != null ? String(order.deliveryDays) : "",
          notes: order.notes || "",
          items,
        }}
      />
    </main>
  );
}
