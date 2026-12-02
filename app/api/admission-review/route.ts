import { NextResponse } from "next/server";
import OpenAI from "openai";
import { supabaseServer } from "@/lib/supabaseServer";
import { sendToN8n } from "@/lib/n8n";
import {
  AdmissionApplication,
  buildAdmissionReviewPrompt,
} from "@/lib/admissionReview";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const applicationId = body.applicationId;

    if (!applicationId) {
      return NextResponse.json(
        { error: "Application ID is required." },
        { status: 400 }
      );
    }

    const { data: application, error: fetchError } = await supabaseServer
      .from("admission_applications")
      .select("*")
      .eq("id", applicationId)
      .single();

    if (fetchError || !application) {
      return NextResponse.json(
        { error: "Admission application not found." },
        { status: 404 }
      );
    }

    const prompt = buildAdmissionReviewPrompt(
      application as AdmissionApplication
    );

    const response = await openai.responses.create({
      model: "gpt-5-mini",
      input: prompt,
    });

    const review = response.output_text;

    if (!review) {
      return NextResponse.json(
        { error: "AI did not return a review." },
        { status: 500 }
      );
    }

    let recommendation = "Ready for Human Review";

    if (review.includes("Needs More Information")) {
      recommendation = "Needs More Information";
    }

    if (review.includes("Needs Document Verification")) {
      recommendation = "Needs Document Verification";
    }

    const { error: updateError } = await supabaseServer
      .from("admission_applications")
      .update({
        ai_review: review,
        ai_recommendation: recommendation,
        updated_at: new Date().toISOString(),
      })
      .eq("id", applicationId);

    if (updateError) {
      console.error("AI review update error:", updateError);

      return NextResponse.json(
        {
          error: "AI review was generated but could not be saved.",
          details: updateError.message,
        },
        { status: 500 }
      );
    }

    // Send completed AI review event to the central n8n workflow.
    // If n8n is unavailable, the AI review remains successfully saved.
    try {
      await sendToN8n({
        event: "admission_ai_review_completed",
        application_id: application.id,
        student_name: application.student_name,
        class_applied_for: application.class_applied_for,
        recommendation,
        parent_email: application.parent_email || null,
        email: application.parent_email || null,
      });
    } catch (n8nError) {
      console.error(
        "n8n admission AI review notification failed:",
        n8nError
      );
    }

    return NextResponse.json({
      message: "AI admission review completed.",
      recommendation,
      review,
    });
  } catch (error) {
    console.error("Admission AI error:", error);

    return NextResponse.json(
      {
        error: "Unable to complete AI admission review.",
      },
      { status: 500 }
    );
  }
}