import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ClientCaseItem, SAMPLE_CLIENT_CASES } from "@/lib/client-cases";

function mapRow(row: {
  id: string;
  tab: string;
  refCode: string;
  customerName: string;
  mobileNumber: string;
  requestType: string;
  handlerCode: string;
  paymentStatus: string;
  amount: number;
  currency: string;
  caseStatus: string;
  tagDate: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}): ClientCaseItem {
  return {
    id: row.id,
    tab: row.tab,
    refCode: row.refCode,
    customerName: row.customerName,
    mobileNumber: row.mobileNumber,
    requestType: row.requestType,
    handlerCode: row.handlerCode,
    paymentStatus:
      row.paymentStatus === "PAID" || row.paymentStatus === "PARTIAL"
        ? row.paymentStatus
        : "UNPAID",
    amount: row.amount,
    currency: row.currency === "KWD" ? "KWD" : "INR",
    caseStatus: row.caseStatus,
    tagDate: row.tagDate,
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function GET() {
  try {
    const rows = await prisma.clientCase.findMany({
      orderBy: [{ createdAt: "desc" }],
    });
    return NextResponse.json({
      success: true,
      cases: rows.map(mapRow),
    });
  } catch (err) {
    console.error("Fetch client cases error:", err);
    return NextResponse.json(
      { error: "Failed to load client cases" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.action === "seedSample") {
      const existingCount = await prisma.clientCase.count();
      if (existingCount === 0) {
        await prisma.clientCase.createMany({
          data: SAMPLE_CLIENT_CASES,
        });
      }
      const rows = await prisma.clientCase.findMany({
        orderBy: [{ createdAt: "desc" }],
      });
      return NextResponse.json({
        success: true,
        cases: rows.map(mapRow),
      });
    }

    const mobileNumber = String(body.mobileNumber || "").trim();
    if (!mobileNumber) {
      return NextResponse.json(
        { error: "Mobile number is required" },
        { status: 400 }
      );
    }

    const created = await prisma.clientCase.create({
      data: {
        tab: String(body.tab || "Airtel / Naveen").trim() || "Airtel / Naveen",
        refCode: String(body.refCode || "").trim(),
        customerName: String(body.customerName || "").trim(),
        mobileNumber,
        requestType: String(body.requestType || "REV").trim() || "REV",
        handlerCode: String(body.handlerCode || "").trim(),
        paymentStatus:
          body.paymentStatus === "PAID" || body.paymentStatus === "PARTIAL"
            ? body.paymentStatus
            : "UNPAID",
        amount: Number.isFinite(Number(body.amount)) ? Number(body.amount) : 0,
        currency: body.currency === "KWD" ? "KWD" : "INR",
        caseStatus: String(body.caseStatus || "PENDING").trim() || "PENDING",
        tagDate: String(body.tagDate || "").trim(),
        notes: String(body.notes || "").trim(),
      },
    });

    return NextResponse.json({ success: true, item: mapRow(created) });
  } catch (err) {
    console.error("Create client case error:", err);
    return NextResponse.json(
      { error: "Failed to create client case" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const id = String(body.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "Missing case id" }, { status: 400 });
    }

    const updated = await prisma.clientCase.update({
      where: { id },
      data: {
        ...(body.tab !== undefined ? { tab: String(body.tab).trim() } : {}),
        ...(body.refCode !== undefined
          ? { refCode: String(body.refCode).trim() }
          : {}),
        ...(body.customerName !== undefined
          ? { customerName: String(body.customerName).trim() }
          : {}),
        ...(body.mobileNumber !== undefined
          ? { mobileNumber: String(body.mobileNumber).trim() }
          : {}),
        ...(body.requestType !== undefined
          ? { requestType: String(body.requestType).trim() }
          : {}),
        ...(body.handlerCode !== undefined
          ? { handlerCode: String(body.handlerCode).trim() }
          : {}),
        ...(body.paymentStatus !== undefined
          ? {
              paymentStatus:
                body.paymentStatus === "PAID" || body.paymentStatus === "PARTIAL"
                  ? body.paymentStatus
                  : "UNPAID",
            }
          : {}),
        ...(body.amount !== undefined
          ? {
              amount: Number.isFinite(Number(body.amount))
                ? Number(body.amount)
                : 0,
            }
          : {}),
        ...(body.currency !== undefined
          ? { currency: body.currency === "KWD" ? "KWD" : "INR" }
          : {}),
        ...(body.caseStatus !== undefined
          ? { caseStatus: String(body.caseStatus).trim() }
          : {}),
        ...(body.tagDate !== undefined
          ? { tagDate: String(body.tagDate).trim() }
          : {}),
        ...(body.notes !== undefined
          ? { notes: String(body.notes).trim() }
          : {}),
      },
    });

    return NextResponse.json({ success: true, item: mapRow(updated) });
  } catch (err) {
    console.error("Update client case error:", err);
    return NextResponse.json(
      { error: "Failed to update client case" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing case id" }, { status: 400 });
    }
    await prisma.clientCase.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete client case error:", err);
    return NextResponse.json(
      { error: "Failed to delete client case" },
      { status: 500 }
    );
  }
}
