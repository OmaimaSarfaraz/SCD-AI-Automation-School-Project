import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { generateTeacherLessonPlan } from "@/lib/teacherAssistant";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      classId,
      subjectId,
      topicId,
      durationMinutes,
      teacherPrompt
    } = body;

    if (!classId || !subjectId || !topicId) {
      return NextResponse.json(
        {
          error:
            "Class, subject and topic are required."
        },
        { status: 400 }
      );
    }

    if (
      !durationMinutes ||
      Number(durationMinutes) <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "A valid class duration is required."
        },
        { status: 400 }
      );
    }

    const { data: classData, error: classError } =
      await supabaseServer
        .from("classes")
        .select(
          "id, class_name, section, academic_year"
        )
        .eq("id", classId)
        .single();

    if (classError || !classData) {
      return NextResponse.json(
        {
          error: "Selected class was not found."
        },
        { status: 404 }
      );
    }

    const { data: subjectData, error: subjectError } =
      await supabaseServer
        .from("subjects")
        .select("id, subject_name")
        .eq("id", subjectId)
        .single();

    if (subjectError || !subjectData) {
      return NextResponse.json(
        {
          error: "Selected subject was not found."
        },
        { status: 404 }
      );
    }

    const {
      data: topicData,
      error: topicError
    } = await supabaseServer
      .from("syllabus_topics")
      .select(
        `
        id,
        class_id,
        subject_id,
        unit_number,
        topic_name,
        semester,
        academic_year
        `
      )
      .eq("id", topicId)
      .eq("class_id", classId)
      .eq("subject_id", subjectId)
      .single();

    if (topicError || !topicData) {
      return NextResponse.json(
        {
          error:
            "Selected syllabus topic was not found for this class and subject."
        },
        { status: 404 }
      );
    }

    const lessonPlan =
      await generateTeacherLessonPlan({
        className: classData.class_name,
        section: classData.section,
        academicYear: classData.academic_year,
        subjectName: subjectData.subject_name,
        unitNumber: topicData.unit_number,
        topicName: topicData.topic_name,
        durationMinutes: Number(durationMinutes),
        teacherPrompt:
          teacherPrompt?.trim() ||
          "Prepare a suitable lesson plan for this topic."
      });

    const { data: savedPlan, error: saveError } =
      await supabaseServer
        .from("lesson_plans")
        .insert({
          class_id: Number(classId),
          subject_id: Number(subjectId),
          topic_id: Number(topicId),
          duration_minutes: Number(
            durationMinutes
          ),
          teacher_prompt:
            teacherPrompt?.trim() ||
            "Prepare a suitable lesson plan for this topic.",
          ai_generated_plan: lessonPlan,
          status: "Draft"
        })
        .select()
        .single();

    if (saveError) {
      console.error(
        "Lesson plan save error:",
        saveError
      );

      return NextResponse.json(
        {
          error:
            "Lesson plan was generated but could not be saved.",
          details: saveError.message,
          lessonPlan
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      lessonPlan,
      savedPlan
    });
  } catch (error) {
    console.error(
      "Teacher Assistant Error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to generate the lesson plan right now."
      },
      { status: 500 }
    );
  }
}