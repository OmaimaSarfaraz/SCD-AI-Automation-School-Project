import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recipientType = searchParams.get("recipient_type");

    let query = supabaseServer
      .from("notifications")
      .select(`
        id,
        recipient_type,
        recipient_id,
        title,
        message,
        notification_type,
        channel,
        status,
        sent_at,
        created_at
      `)
      .order("created_at", { ascending: false });

    if (recipientType) {
      query = query.eq("recipient_type", recipientType);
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
      { error: "Failed to load notifications." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      recipient_type,
      recipient_id,
      title,
      message,
      notification_type,
      channel
    } = body;

    if (!title || !message) {
      return NextResponse.json(
        { error: "Title and message are required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseServer
      .from("notifications")
      .insert({
        recipient_type: recipient_type || "Admin",
        recipient_id: recipient_id || null,
        title,
        message,
        notification_type:
          notification_type || "General",
        channel: channel || "In-App",
        status: "Pending"
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Failed to create notification." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      id,
      status
    } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: "Notification ID and status are required." },
        { status: 400 }
      );
    }

    const updateData: {
      status: string;
      sent_at?: string | null;
    } = {
      status
    };

    if (status === "Sent") {
      updateData.sent_at = new Date().toISOString();
    }

    if (status === "Pending") {
      updateData.sent_at = null;
    }

    const { data, error } = await supabaseServer
      .from("notifications")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Failed to update notification." },
      { status: 500 }
    );
  }
}