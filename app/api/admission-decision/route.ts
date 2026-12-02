import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerAuthClient } from "@/lib/supabaseServerAuth";
import { supabaseServer } from "@/lib/supabaseServer";
import { sendToN8n } from "@/lib/n8n";

export async function POST(request: NextRequest) {
  try {
    const auth = await createSupabaseServerAuthClient();
    const {
      data: { user },
    } = await auth.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Login required." }, { status: 401 });
    }

    const { data: profile } = await auth
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const applicationId = Number(body.applicationId);
    const decision = String(body.decision || "").toLowerCase();

    if (!Number.isInteger(applicationId) || applicationId <= 0 || !["approved", "rejected"].includes(decision)) {
      return NextResponse.json({ error: "Valid application ID and decision are required." }, { status: 400 });
    }

    const { data: existing, error: lookupError } = await supabaseServer
      .from("admission_applications")
      .select("id, student_name, class_applied_for, parent_email, admission_status")
      .eq("id", applicationId)
      .maybeSingle();

    if (lookupError || !existing) {
      return NextResponse.json({ error: "Admission application not found." }, { status: 404 });
    }

    if (existing.admission_status === "Approved" || existing.admission_status === "Rejected") {
      return NextResponse.json({ error: "A final decision has already been recorded." }, { status: 409 });
    }

    const finalStatus = decision === "approved" ? "Approved" : "Rejected";
    const { data: updated, error: updateError } = await supabaseServer
      .from("admission_applications")
      .update({ admission_status: finalStatus })
      .eq("id", applicationId)
      .select("id, student_name, class_applied_for, parent_email, admission_status")
      .single();

    if (updateError || !updated) {
      return NextResponse.json({ error: updateError?.message || "Unable to update application." }, { status: 500 });
    }

    let n8nTriggered = false;
    try {
      await sendToN8n({
        event: "admission_decision",
        application_id: updated.id,
        student_name: updated.student_name,
        class_applied_for: updated.class_applied_for,
        parent_email: updated.parent_email,
        email: updated.parent_email,
        decision,
        status: decision,
      });
      n8nTriggered = true;
    } catch (error) {
      console.error("Admission decision n8n error:", error);
    }

    return NextResponse.json({ success: true, application: updated, n8n_triggered: n8nTriggered });
  } catch (error) {
    console.error("Admission decision error:", error);
    return NextResponse.json({ error: "Unable to process admission decision." }, { status: 500 });
  }
}