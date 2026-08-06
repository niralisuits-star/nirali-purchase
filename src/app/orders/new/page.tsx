import { prisma } from "@/lib/db";
import { OrderForm } from "@/components/OrderForm";

export const dynamic = "force-dynamic";

export default async function NewOrderPage() {
  const suppliers = await prisma.supplier.findMany({
    where: { archived: false },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-[#2b2118]">New purchase order</h1>
      <OrderForm mode="create" suppliers={suppliers} />
    </main>
  );
}
