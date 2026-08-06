import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeArchived = searchParams.get("archived") === "1";
    const suppliers = await prisma.supplier.findMany({
      where: includeArchived ? undefined : { archived: false },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(suppliers);
  } catch (error) {
    console.error("GET /api/suppliers", error);
    return NextResponse.json({ error: "Could not load suppliers" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = String(body.name || "").trim();
  if (!name) {
    return NextResponse.json({ error: "Supplier name is required" }, { status: 400 });
  }

  const supplier = await prisma.supplier.create({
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
