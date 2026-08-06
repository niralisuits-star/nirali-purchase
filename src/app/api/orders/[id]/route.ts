import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

type ItemInput = {
  designNumber: string;
  category: string;
  description?: string;
  quantity: number;
  sets: number;
  unitPrice: number;
  images?: string[];
};

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const order = await prisma.purchaseOrder.findUnique({
    where: { id: params.id },
    include: { supplier: true, items: true },
  });
  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(order);
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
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

  if (!purchaserName || !supplierId || !items.length) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  await prisma.orderItem.deleteMany({ where: { orderId: params.id } });

  const order = await prisma.purchaseOrder.update({
    where: { id: params.id },
    data: {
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

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const order = await prisma.purchaseOrder.update({
    where: { id: params.id },
    data: {
      ...(typeof body.archived === "boolean" ? { archived: body.archived } : {}),
    },
    include: { supplier: true, items: true },
  });
  return NextResponse.json(order);
}
