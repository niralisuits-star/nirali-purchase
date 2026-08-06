import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const name = String(body.name || "").trim();
  if (!name) {
    return NextResponse.json({ error: "Supplier name is required" }, { status: 400 });
  }

  const supplier = await prisma.supplier.update({
    where: { id: params.id },
    data: {
      name,
      contactPerson: body.contactPerson?.trim() || null,
      phone: body.phone?.trim() || null,
      address: body.address?.trim() || null,
      gstNumber: body.gstNumber?.trim() || null,
      email: body.email?.trim() || null,
    },
  });

  return NextResponse.json(supplier);
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const supplier = await prisma.supplier.update({
    where: { id: params.id },
    data: { archived: Boolean(body.archived) },
  });
  return NextResponse.json(supplier);
}
