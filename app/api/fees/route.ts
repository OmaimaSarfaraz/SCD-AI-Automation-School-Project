import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { sendToN8n } from "@/lib/n8n";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const month = searchParams.get("month");
    const year = searchParams.get("year");

    let query = supabaseServer
      .from("student_fees")
      .select(`
        id,
        student_id,
        fee_month,
        fee_year,
        amount_due,
        amount_paid,
        due_date,
        payment_date,
        status,
        remarks,
        students (
          student_name,
          father_name,
          admission_no,
          class_id,
          section
        )
      `)
      .order("id", { ascending: false });

    if (month) {
      query = query.eq("fee_month", month);
    }

    if (year) {
      query = query.eq("fee_year", Number(year));
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(data || []);
  } catch {
    return NextResponse.json(
      { error: "Failed to load fee records." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      student_id,
      fee_month,
      fee_year,
      amount_due,
      amount_paid,
      due_date,
      payment_date,
      status,
      remarks
    } = body;

    if (!student_id || !amount_due) {
      return NextResponse.json(
        { error: "Student and amount due are required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseServer
      .from("student_fees")
      .insert({
        student_id,
        fee_month,
        fee_year,
        amount_due,
        amount_paid: amount_paid || 0,
        due_date,
        payment_date: payment_date || null,
        status: status || "Unpaid",
        remarks: remarks || null
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    try {
      await sendToN8n({
        event: "fee_recorded",
        fee_id: data.id,
        student_id: data.student_id,
        fee_month: data.fee_month,
        fee_year: data.fee_year,
        amount_due: data.amount_due,
        amount_paid: data.amount_paid,
        due_date: data.due_date,
        payment_date: data.payment_date,
        status: data.status,
        remarks: data.remarks,
      });
    } catch (n8nError) {
      console.error("n8n fee notification failed:", n8nError);
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Failed to save fee record." },
      { status: 500 }
    );
  }
}