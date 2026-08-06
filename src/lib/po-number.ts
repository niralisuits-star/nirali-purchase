import { prisma } from "./db";

/** Format: PO-YYYYMMDD-001 */
export async function generatePoNumber(purchaseDate: Date) {
  const yyyy = purchaseDate.getFullYear();
  const mm = String(purchaseDate.getMonth() + 1).padStart(2, "0");
  const dd = String(purchaseDate.getDate()).padStart(2, "0");
  const prefix = `PO-${yyyy}${mm}${dd}-`;

  const existing = await prisma.purchaseOrder.findMany({
    where: { poNumber: { startsWith: prefix } },
    select: { poNumber: true },
    orderBy: { poNumber: "desc" },
    take: 1,
  });

  let next = 1;
  if (existing[0]) {
    const last = existing[0].poNumber.slice(prefix.length);
    const n = parseInt(last, 10);
    if (!Number.isNaN(n)) next = n + 1;
  }

  return `${prefix}${String(next).padStart(3, "0")}`;
}
