import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const updated = await prisma.competitor.update({
    where: { id },
    data: { ...(body.watchlisted !== undefined ? { watchlisted: body.watchlisted } : {}) },
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.competitor.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
