import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import {
  DEFAULT_COLUMNS,
  DEFAULT_TRACKER_SHEETS,
  SheetRow,
  TrackerSheetData,
  createBlankRows,
} from "@/lib/tracker-sheets";

function mapSheet(row: {
  id: string;
  name: string;
  sortOrder: number;
  columns: Prisma.JsonValue;
  rows: Prisma.JsonValue;
}): TrackerSheetData {
  return {
    id: row.id,
    name: row.name,
    sortOrder: row.sortOrder,
    columns: Array.isArray(row.columns)
      ? (row.columns as string[])
      : DEFAULT_COLUMNS,
    rows: Array.isArray(row.rows) ? (row.rows as unknown as SheetRow[]) : [],
  };
}

async function ensureSeeded() {
  const count = await prisma.trackerSheet.count();
  if (count === 0) {
    for (const sheet of DEFAULT_TRACKER_SHEETS) {
      await prisma.trackerSheet.create({
        data: {
          name: sheet.name,
          sortOrder: sheet.sortOrder,
          columns: sheet.columns as unknown as Prisma.InputJsonValue,
          rows: sheet.rows as unknown as Prisma.InputJsonValue,
        },
      });
    }
  }
}

export async function GET() {
  try {
    await ensureSeeded();
    const sheets = await prisma.trackerSheet.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({
      success: true,
      sheets: sheets.map(mapSheet),
    });
  } catch (err) {
    console.error("Fetch tracker sheets error:", err);
    return NextResponse.json(
      { error: "Failed to load sheets" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Sheet name is required" },
        { status: 400 }
      );
    }

    const existingCount = await prisma.trackerSheet.count();
    const created = await prisma.trackerSheet.create({
      data: {
        name,
        sortOrder: existingCount,
        columns: DEFAULT_COLUMNS as unknown as Prisma.InputJsonValue,
        rows: createBlankRows(22) as unknown as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({ success: true, sheet: mapSheet(created) });
  } catch (err) {
    console.error("Create tracker sheet error:", err);
    return NextResponse.json(
      { error: "Failed to create sheet (name may already exist)" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const id = String(body.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "Missing sheet id" }, { status: 400 });
    }

    const updated = await prisma.trackerSheet.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.columns !== undefined
          ? { columns: body.columns as Prisma.InputJsonValue }
          : {}),
        ...(body.rows !== undefined
          ? { rows: body.rows as Prisma.InputJsonValue }
          : {}),
      },
    });

    return NextResponse.json({ success: true, sheet: mapSheet(updated) });
  } catch (err) {
    console.error("Update tracker sheet error:", err);
    return NextResponse.json(
      { error: "Failed to save sheet" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing sheet id" }, { status: 400 });
    }
    await prisma.trackerSheet.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete tracker sheet error:", err);
    return NextResponse.json(
      { error: "Failed to delete sheet" },
      { status: 500 }
    );
  }
}
