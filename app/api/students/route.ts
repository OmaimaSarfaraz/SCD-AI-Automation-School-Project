import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const classId = searchParams.get("classId");

    let query = supabaseAdmin
      .from("students")
      .select(`
        id,
        student_name,
        father_name,
        class_id,
        section,
        admission_no,
        status
      `)
      .order("student_name", {
        ascending: true
      });

    /*
     * Only filter by class when a class was supplied.
     */
    if (classId) {
      const parsedClassId = Number(classId);

      if (Number.isNaN(parsedClassId)) {
        return NextResponse.json(
          {
            error: "Invalid classId."
          },
          { status: 400 }
        );
      }

      query = query.eq("class_id", parsedClassId);
    }

    /*
     * We intentionally do NOT use:
     *
     * .eq("status", "Active")
     *
     * here because existing databases sometimes contain
     * Active / active / ACTIVE.
     *
     * Instead we retrieve students and normalize the
     * status in JavaScript.
     */
    const { data, error } = await query;

    if (error) {
      console.error(
        "Students API error:",
        error
      );

      return NextResponse.json(
        {
          error: error.message
        },
        { status: 500 }
      );
    }

    const students = (data || [])
      .filter((student) => {
        const status =
          String(student.status || "")
            .trim()
            .toLowerCase();

        /*
         * Empty status is also allowed temporarily so
         * incorrectly populated student records do not
         * disappear from the UI.
         */
        return (
          status === "" ||
          status === "active"
        );
      })
      .map((student) => ({
        ...student,
        status:
          String(student.status || "Active")
            .trim() || "Active"
      }));

    return NextResponse.json(students);
  } catch (error) {
    console.error(
      "GET /api/students error:",
      error
    );

    return NextResponse.json(
      {
        error: "Failed to load students."
      },
      { status: 500 }
    );
  }
}