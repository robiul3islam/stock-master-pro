import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();

  const file = await prisma.portfolioFile.update({
    where: { id },
    data: {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.status !== undefined ? { status: body.status } : {}),
      ...(body.categoryId !== undefined ? { categoryId: body.categoryId } : {}),
      ...(body.keywordsText !== undefined
        ? {
            keywordsText: body.keywordsText,
            keywordCount: body.keywordsText.split(",").map((k: string) => k.trim()).filter(Boolean).length,
          }
        : {}),
    },
  });

  return NextResponse.json(file);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.portfolioFile.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
