import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerAuthClient } from "@/lib/supabaseServerAuth";
import { supabaseServer } from "@/lib/supabaseServer";
import { sendToN8n } from "@/lib/n8n";

export async function POST(request: NextRequest) {
  try {
    const authClient = await createSupabaseServerAuthClient();
    const { data: { user }, error: authError } = await authClient.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const { data: profile, error: profileError } = await authClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile || profile.role !== "admin") {
      return NextResponse.json({ error: "Only an admin can create holidays." }, { status: 403 });
    }

    const body = await request.json();
    const holiday_name = typeof body.holiday_name === "string" ? body.holiday_name.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const start_date = body.start_date;
    const end_date = body.end_date;

    if (!holiday_name || !start_date || !end_date) {
      return NextResponse.json({ error: "Holiday name, start date and end date are required." }, { status: 400 });
    }

    if (typeof start_date !== "string" || typeof end_date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(start_date) || !/^\d{4}-\d{2}-\d{2}$/.test(end_date) || start_date > end_date) {
      return NextResponse.json({ error: "Please provide valid dates. End date must not precede start date." }, { status: 400 });
    }

    const { data, error } = await supabaseServer
      .from("holidays")
      .insert({ holiday_name, description: description || null, start_date, end_date })
      .select("id, holiday_name, description, start_date, end_date")
      .single();

    if (error) {
      console.error("Holiday insert error:", error);
      return NextResponse.json({ error: "Holiday could not be saved.", details: error.message }, { status: 500 });
    }

    let n8nTriggered = false;
    try {
      await sendToN8n({
        event: "holiday_created",
        holiday_id: data.id,
        holiday_name: data.holiday_name,
        description: data.description,
        start_date: data.start_date,
        end_date: data.end_date,
        created_by: user.id,
      });
      n8nTriggered = true;
    } catch (n8nError) {
      console.error("n8n holiday event failed:", n8nError);
    }

    return NextResponse.json({
      success: true,
      holiday: data,
      n8n_triggered: n8nTriggered,
      message: n8nTriggered ? "Holiday saved and automation triggered." : "Holiday saved, but the automation could not be triggered.",
    });
  } catch (error) {
    console.error("POST /api/holidays error:", error);
    return NextResponse.json({ error: "Failed to create holiday." }, { status: 500 });
  }
}
