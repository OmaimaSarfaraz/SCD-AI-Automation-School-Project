import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { supabaseServer } from "@/lib/supabaseServer";
import { sendToN8n } from "@/lib/n8n";

async function checkAdmin(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  if (!authorization) {
    return null;
  }

  const token = authorization.replace("Bearer ", "");

  const {
    data: { user },
    error
  } = await supabase.auth.getUser(token);

  if (error || !user) {
    return null;
  }

  return user;
}

export async function GET() {
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .order("publish_date", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  try {
    const user = await checkAdmin(request);

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Please login as admin." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      title,
      content,
      announcement_type,
      publish_date,
      expiry_date,
      is_active,
      audience
    } = body;

    const finalPublishDate =
      publish_date ||
      new Date().toISOString().split("T")[0];

    if (!title || !content) {
      return NextResponse.json(
        {
          error: "Title and content are required."
        },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseServer
      .from("announcements")
      .insert([
        {
          title,
          content,
          announcement_type:
            announcement_type || "General",
          publish_date: finalPublishDate,
          expiry_date: expiry_date || null,
          is_active: is_active ?? true
        }
      ])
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
        event: "new_announcement",
        announcement_id: data.id,
        title: data.title,
        content: data.content,
        announcement_type: data.announcement_type,
        publish_date: data.publish_date,
        expiry_date: data.expiry_date,
        is_active: data.is_active,
        // The n8n notification gate requires an audience.
        // Use the selected audience when supplied; otherwise target all.
        audience: audience || "all",
        recipient_audience: audience || "all",
      });
    } catch (n8nError) {
      console.error("n8n announcement notification failed:", n8nError);
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await checkAdmin(request);

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Please login as admin." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      id,
      title,
      content,
      announcement_type,
      publish_date,
      expiry_date,
      is_active,
      audience
    } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Announcement ID is required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseServer
      .from("announcements")
      .update({
        title,
        content,
        announcement_type,
        publish_date,
        expiry_date: expiry_date || null,
        is_active
      })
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
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await checkAdmin(request);

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Please login as admin." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Announcement ID is required." },
        { status: 400 }
      );
    }

    const { error } = await supabaseServer
      .from("announcements")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Announcement deleted successfully."
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}