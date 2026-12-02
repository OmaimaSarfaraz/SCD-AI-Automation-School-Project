import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

const ATTENDANCE_THRESHOLD = Number(
  process.env.ATTENDANCE_THRESHOLD ?? 75
);


export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const classId = searchParams.get("classId");

    if (!classId) {
      return NextResponse.json(
        { error: "Class is required." },
        { status: 400 }
      );
    }

    const { data: students, error: studentsError } =
      await supabaseServer
        .from("students")
        .select(`
          id,
          student_name,
          father_name,
          class_id,
          section,
          admission_no
        `)
        .eq("class_id", classId)
        .eq("status", "Active")
        .order("student_name", { ascending: true });

    if (studentsError) {
      return NextResponse.json(
        { error: studentsError.message },
        { status: 500 }
      );
    }

    const studentIds = (students || []).map(
      (student) => student.id
    );

    if (studentIds.length === 0) {
      return NextResponse.json([]);
    }

    const { data: attendance, error: attendanceError } =
      await supabaseServer
        .from("attendance")
        .select("student_id,status")
        .in("student_id", studentIds);

    if (attendanceError) {
      return NextResponse.json(
        { error: attendanceError.message },
        { status: 500 }
      );
    }

    const summary = (students || []).map((student) => {
      const records = (attendance || []).filter(
        (record) => record.student_id === student.id
      );

      const present = records.filter(
        (record) => record.status === "Present"
      ).length;

      const absent = records.filter(
        (record) => record.status === "Absent"
      ).length;

      const leave = records.filter(
        (record) => record.status === "Leave"
      ).length;

      const total = records.length;

      const percentage =
        total > 0 ? (present / total) * 100 : 0;

      return {
        ...student,
        present,
        absent,
        leave,
        total,
        percentage: Number(percentage.toFixed(2)),
        belowThreshold: percentage < ATTENDANCE_THRESHOLD

      };
    });

    return NextResponse.json(summary);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to calculate attendance summary." },
      { status: 500 }
    );
  }
}