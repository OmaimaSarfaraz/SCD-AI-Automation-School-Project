import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { generateFAQAnswer } from "@/lib/faqAssistant";

export async function GET() {
  const { data, error } = await supabaseServer
    .from("faq")
    .select("*")
    .eq("is_active", true)
    .order("id", { ascending: true });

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
    const body = await request.json();

    const question = body.question?.trim();

    if (!question) {
      return NextResponse.json(
        { error: "Question is required." },
        { status: 400 }
      );
    }

    const { data: faqs, error } = await supabaseServer
      .from("faq")
      .select(
        "id, question, answer, category, source, is_active"
      )
      .eq("is_active", true)
      .order("id", { ascending: true });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    const answer = await generateFAQAnswer(
      question,
      faqs || []
    );

    return NextResponse.json({
      question,
      answer
    });
  } catch (error) {
    console.error("FAQ Assistant Error:", error);

    return NextResponse.json(
      {
        error:
          "Unable to generate an answer right now."
      },
      { status: 500 }
    );
  }
}