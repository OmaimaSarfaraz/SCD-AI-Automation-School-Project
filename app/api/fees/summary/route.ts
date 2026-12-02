import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export async function GET() {
  try {
    const { data, error } = await supabaseServer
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
        students (
          student_name,
          father_name,
          admission_no
        )
      `)
      .order("due_date", { ascending: true });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    const records = data || [];

    let totalDue = 0;
    let totalPaid = 0;
    let totalOutstanding = 0;
    let paidCount = 0;
    let partialCount = 0;
    let unpaidCount = 0;
    let overdueCount = 0;

    const today = new Date().toISOString().split("T")[0];

    records.forEach((record) => {
      const due = Number(record.amount_due || 0);
      const paid = Number(record.amount_paid || 0);
      const outstanding = Math.max(due - paid, 0);

      totalDue += due;
      totalPaid += paid;
      totalOutstanding += outstanding;

      if (record.status === "Paid") {
        paidCount++;
      } else if (record.status === "Partial") {
        partialCount++;
      } else {
        unpaidCount++;
      }

      if (
        outstanding > 0 &&
        record.due_date &&
        record.due_date < today
      ) {
        overdueCount++;
      }
    });

    return NextResponse.json({
      totalRecords: records.length,
      totalDue,
      totalPaid,
      totalOutstanding,
      paidCount,
      partialCount,
      unpaidCount,
      overdueCount
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate fee summary." },
      { status: 500 }
    );
  }
}