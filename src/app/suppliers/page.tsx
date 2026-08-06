import { prisma } from "@/lib/db";
import { SupplierManager } from "@/components/SupplierManager";

export const dynamic = "force-dynamic";

export default async function SuppliersPage({
  searchParams,
}: {
  searchParams: { archived?: string };
}) {
  const showArchived = searchParams.archived === "1";
  const suppliers = await prisma.supplier.findMany({
    where: showArchived ? { archived: true } : { archived: false },
    orderBy: { name: "asc" },
  });

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-[#2b2118]">Suppliers</h1>
      <SupplierManager initialSuppliers={suppliers} showArchived={showArchived} />
    </main>
  );
}
