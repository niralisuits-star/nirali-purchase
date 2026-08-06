import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generatePoNumber } from "@/lib/po-number";

type ItemInput = {
  designNumber: string;
  category: string;
  description?: string;
  quantity: number;
  sets: number;
  unitPrice: number;
  images?: string[];
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const category = searchParams.get("category") || "";
  const archived = searchParams.get("archived") === "1";
  const from = searchParams.get("from");
  const to = searchParams.get("to");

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
      ...(category
        ? { items: { some: { category } } }
        : {}),
    },
    include: {
      supplier: true,
      items: true,
    },
    orderBy: { purchaseDate: "desc" },
  });

  return NextResponse.json(orders);
}

export async function POST(request: Request) {
  const body = await request.json();
  const purchaserName = String(body.purchaserName || "").trim();
  const supplierId = String(body.supplierId || "").trim();
  const purchaseDate = body.purchaseDate
    ? new Date(body.purchaseDate)
    : new Date();
  const deliveryDays =
    body.deliveryDays === "" || body.deliveryDays == null
      ? null
      : Number(body.deliveryDays);
  const notes = body.notes?.trim() || null;
  const items = (body.items || []) as ItemInput[];

  if (!purchaserName) {
    return NextResponse.json({ error: "Purchaser name is required" }, { status: 400 });
  }
  if (!supplierId) {
    return NextResponse.json({ error: "Supplier is required" }, { status: 400 });
  }
  if (!items.length) {
    return NextResponse.json({ error: "Add at least one product" }, { status: 400 });
  }

  for (const item of items) {
    if (!item.designNumber?.trim()) {
      return NextResponse.json({ error: "Design number is required for all products" }, { status: 400 });
    }
    if (!["Stitched", "Unstitched"].includes(item.category)) {
      return NextResponse.json({ error: "Category must be Stitched or Unstitched" }, { status: 400 });
    }
    if (!(Number(item.quantity) > 0) || !(Number(item.sets) > 0) || !(Number(item.unitPrice) >= 0)) {
      return NextResponse.json({ error: "Invalid quantity, sets, or price" }, { status: 400 });
    }
  }

  const poNumber = await generatePoNumber(purchaseDate);

  const order = await prisma.purchaseOrder.create({
    data: {
      poNumber,
      purchaseDate,
      purchaserName,
      supplierId,
      deliveryDays: Number.isFinite(deliveryDays as number) ? deliveryDays : null,
      notes,
      items: {
        create: items.map((item) => ({
          designNumber: item.designNumber.trim(),
          category: item.category,
          description: item.description?.trim() || null,
          quantity: Number(item.quantity),
          sets: Number(item.sets) || 1,
          unitPrice: Number(item.unitPrice),
          images: JSON.stringify(item.images || []),
        })),
      },
    },
    include: { supplier: true, items: true },
  });

  return NextResponse.json(order);
}
