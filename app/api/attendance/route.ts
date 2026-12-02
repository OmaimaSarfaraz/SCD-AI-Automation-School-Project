import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendToN8n } from "@/lib/n8n";

const ATTENDANCE_THRESHOLD = Number(
  process.env.ATTENDANCE_THRESHOLD ?? 75
);


const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL!;

const supabaseServiceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseServiceRoleKey
);

type AttendanceSubmission = {
  student_id: number;
  status: string;
  remarks?: string;
};

/*
 * GET
 *
 * Loads students belonging to the selected class
 * and the attendance record for the selected date.
 */
export async function GET(
  request: NextRequest
) {
  try {
    const { searchParams } =
      new URL(request.url);

    const date = searchParams.get("date");
    const classId = searchParams.get("classId");

    if (!date || !classId) {
      return NextResponse.json(
        {
          error:
            "Date and classId are required."
        },
        { status: 400 }
      );
    }

    const parsedClassId = Number(classId);

    if (Number.isNaN(parsedClassId)) {
      return NextResponse.json(
        {
          error: "Invalid classId."
        },
        { status: 400 }
      );
    }

    /*
     * IMPORTANT:
     *
     * Do not use .eq("status", "Active") here.
     *
     * The database may contain Active, active, ACTIVE,
     * or even an empty status.
     *
     * We load the class students first and normalize
     * the status below.
     */
    const {
      data: rawStudents,
      error: studentsError
    } = await supabaseAdmin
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
      .eq("class_id", parsedClassId)
      .order("student_name", {
        ascending: true
      });

    if (studentsError) {
      console.error(
        "Students query error:",
        studentsError
      );

      return NextResponse.json(
        {
          error: studentsError.message
        },
        { status: 500 }
      );
    }

    /*
     * Normalize status.
     */
    const students = (rawStudents || [])
      .filter((student) => {
        const status =
          String(student.status || "")
            .trim()
            .toLowerCase();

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

    /*
     * Get student IDs.
     */
    const studentIds =
      students.map(
        (student) => student.id
      );

    /*
     * If there are no students, return an empty
     * list immediately.
     *
     * This also prevents an empty .in() query.
     */
    if (studentIds.length === 0) {
      return NextResponse.json([]);
    }

    /*
     * Load attendance for the selected date.
     */
    const {
      data: attendance,
      error: attendanceError
    } = await supabaseAdmin
      .from("attendance")
      .select(`
        id,
        student_id,
        attendance_date,
        status,
        remarks
      `)
      .eq("attendance_date", date)
      .in("student_id", studentIds);

    if (attendanceError) {
      console.error(
        "Attendance query error:",
        attendanceError
      );

      return NextResponse.json(
        {
          error: attendanceError.message
        },
        { status: 500 }
      );
    }

    /*
     * Merge students with attendance.
     */
    const result = students.map(
      (student) => {
        const record =
          (attendance || []).find(
            (item) =>
              item.student_id === student.id
          ) || null;

        return {
          ...student,
          attendance: record
        };
      }
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error(
      "GET /api/attendance error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to load attendance."
      },
      { status: 500 }
    );
  }
}

/*
 * POST
 *
 * Saves the complete attendance sheet.
 */
export async function POST(
  request: NextRequest
) {
  try {
    const body = await request.json();

    const classId = Number(body.class_id);
    const attendanceDate =
      body.attendance_date;

    const attendance =
      body.attendance as AttendanceSubmission[];

    if (
      !body.class_id ||
      !attendanceDate ||
      !Array.isArray(attendance)
    ) {
      return NextResponse.json(
        {
          error:
            "Class, attendance date and attendance records are required."
        },
        { status: 400 }
      );
    }

    if (Number.isNaN(classId)) {
      return NextResponse.json(
        {
          error: "Invalid class_id."
        },
        { status: 400 }
      );
    }

    if (attendance.length === 0) {
      return NextResponse.json(
        {
          error:
            "At least one attendance record is required."
        },
        { status: 400 }
      );
    }

    const allowedStatuses = [
      "Present",
      "Absent",
      "Leave"
    ];

    for (const record of attendance) {
      if (!record.student_id) {
        return NextResponse.json(
          {
            error:
              "Every attendance record must have a student_id."
          },
          { status: 400 }
        );
      }

      if (
        !allowedStatuses.includes(
          record.status
        )
      ) {
        return NextResponse.json(
          {
            error:
              "Attendance status must be Present, Absent, or Leave."
          },
          { status: 400 }
        );
      }
    }

    const studentIds =
      attendance.map(
        (record) => record.student_id
      );

    const uniqueStudentIds =
      new Set(studentIds);

    if (
      uniqueStudentIds.size !==
      studentIds.length
    ) {
      return NextResponse.json(
        {
          error:
            "Duplicate student attendance records were submitted."
        },
        { status: 400 }
      );
    }

    /*
     * Verify submitted students belong to
     * the selected class.
     */
    const {
      data: classStudents,
      error: classStudentsError
    } = await supabaseAdmin
      .from("students")
      .select(`
        id,
        student_name,
        class_id,
        section,
        status
      `)
      .eq("class_id", classId)
      .in("id", studentIds);

    if (classStudentsError) {
      console.error(
        "Class students query error:",
        classStudentsError
      );

      return NextResponse.json(
        {
          error:
            classStudentsError.message
        },
        { status: 500 }
      );
    }

    /*
     * Filter inactive students case-insensitively.
     */
    const activeClassStudents =
      (classStudents || []).filter(
        (student) => {
          const status =
            String(student.status || "")
              .trim()
              .toLowerCase();

          return (
            status === "" ||
            status === "active"
          );
        }
      );

    if (
      activeClassStudents.length !==
      attendance.length
    ) {
      return NextResponse.json(
        {
          error:
            "Some submitted students do not belong to the selected class or are not active."
        },
        { status: 400 }
      );
    }

    const rows = attendance.map(
      (record) => ({
        student_id: record.student_id,
        attendance_date: attendanceDate,
        status: record.status,
        remarks:
          record.remarks || null
      })
    );

    const {
      data: savedAttendance,
      error: saveError
    } = await supabaseAdmin
      .from("attendance")
      .upsert(rows, {
        onConflict:
          "student_id,attendance_date"
      })
      .select();

    if (saveError) {
      console.error(
        "Attendance save error:",
        saveError
      );

      return NextResponse.json(
        {
          error: saveError.message
        },
        { status: 500 }
      );
    }

    let attendanceRecordedN8nTriggered = false;
    const attendanceRecordedN8nErrors: string[] = [];

    /*
     * Attendance analysis.
     */
    const lowAttendanceStudents: Array<{
      student_id: number;
      student_name: string;
      attendance_percentage: number;
      threshold: number;
      attendance_date: string;
      class_id: number;
    }> = [];

    const attendanceAnalysis: Array<{
      student_id: number;
      student_name: string;
      present: number;
      absent: number;
      leave: number;
      total: number;
      attendance_percentage: number;
      below_threshold: boolean;
    }> = [];

    for (const student of activeClassStudents) {
      const {
        data: history,
        error: historyError
      } = await supabaseAdmin
        .from("attendance")
        .select(`
          id,
          student_id,
          attendance_date,
          status
        `)
        .eq(
          "student_id",
          student.id
        );

      if (historyError) {
        console.error(
          `Attendance history error for student ${student.id}:`,
          historyError
        );

        return NextResponse.json(
          {
            error:
              `Failed to calculate attendance for ${student.student_name}.`
          },
          { status: 500 }
        );
      }

      const presentCount =
        (history || []).filter(
          (record) =>
            record.status === "Present"
        ).length;

      const absentCount =
        (history || []).filter(
          (record) =>
            record.status === "Absent"
        ).length;

      const leaveCount =
        (history || []).filter(
          (record) =>
            record.status === "Leave"
        ).length;

      const countedDays =
        presentCount + absentCount;

      const percentage =
        countedDays === 0
          ? 100
          : Number(
              (
                (presentCount /
                  countedDays) *
                100
              ).toFixed(2)
            );

      const belowThreshold =
        percentage < ATTENDANCE_THRESHOLD;

      attendanceAnalysis.push({
        student_id: student.id,
        student_name:
          student.student_name,
        present: presentCount,
        absent: absentCount,
        leave: leaveCount,
        total:
          presentCount +
          absentCount +
          leaveCount,
        attendance_percentage:
          percentage,
        below_threshold:
          belowThreshold
      });

      if (belowThreshold) {
        lowAttendanceStudents.push({
          student_id: student.id,
          student_name:
            student.student_name,
          attendance_percentage:
            percentage,
          threshold:
            ATTENDANCE_THRESHOLD,
          attendance_date:
            attendanceDate,
          class_id: classId
        });
      }
    }

    /*
     * Send attendance_recorded after percentages are available. The n8n
     * rule gate reads attendance_percentage/threshold for this event.
     */
    for (const record of attendance) {
      const student = activeClassStudents.find(
        (item) => item.id === record.student_id
      );
      const analysis = attendanceAnalysis.find(
        (item) => item.student_id === record.student_id
      );

      try {
        await sendToN8n({
          event: "attendance_recorded",
          student_id: record.student_id,
          student_name: student?.student_name || null,
          status: record.status,
          remarks: record.remarks || null,
          attendance_date: attendanceDate,
          class_id: classId,
          attendance_percentage: analysis?.attendance_percentage ?? 100,
          threshold: ATTENDANCE_THRESHOLD,
          below_threshold: analysis?.below_threshold ?? false,
        });
        attendanceRecordedN8nTriggered = true;
      } catch (n8nError) {
        console.error(
          `n8n attendance-recorded notification failed for student ${record.student_id}:`,
          n8nError
        );
        attendanceRecordedN8nErrors.push(
          `Student ${record.student_id}: failed to send attendance_recorded event`
        );
      }
    }

    /*
     * n8n automation.
     */
    const n8nWebhookUrl =
      process.env
        .N8N_SCHOOL_EVENTS_WEBHOOK_URL ||
      (process.env.NODE_ENV ===
      "development"
        ? "http://localhost:5678/webhook/school-events"
        : "");

    let n8nTriggered = false;
    const n8nErrors: string[] = [...attendanceRecordedN8nErrors];

    if (
      n8nWebhookUrl &&
      lowAttendanceStudents.length > 0
    ) {
      for (const student of lowAttendanceStudents) {
        try {
          const n8nResponse =
            await fetch(
              n8nWebhookUrl,
              {
                method: "POST",
                headers: {
                  "Content-Type":
                    "application/json"
                },
                body: JSON.stringify({
                  event:
                    "low_attendance",
                  student_id:
                    student.student_id,
                  student_name:
                    student.student_name,
                  attendance_percentage:
                    student.attendance_percentage,
                  threshold:
                    student.threshold,
                  attendance_date:
                    student.attendance_date,
                  class_id:
                    student.class_id
                })
              }
            );

          if (!n8nResponse.ok) {
            const errorText =
              await n8nResponse.text();

            n8nErrors.push(
              `${student.student_name}: n8n returned ${n8nResponse.status} ${errorText}`
            );
          } else {
            n8nTriggered = true;
          }
        } catch (error) {
          console.error(
            `n8n error for ${student.student_name}:`,
            error
          );

          n8nErrors.push(
            `${student.student_name}: Failed to connect to n8n`
          );
        }
      }
    }

    if (
      lowAttendanceStudents.length > 0 &&
      !n8nWebhookUrl
    ) {
      n8nErrors.push(
        "N8N_SCHOOL_EVENTS_WEBHOOK_URL is not configured."
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Attendance saved successfully.",
      attendance_date:
        attendanceDate,
      class_id: classId,
      saved_count:
        savedAttendance?.length || 0,
      attendance_analysis:
        attendanceAnalysis,
      low_attendance_students:
        lowAttendanceStudents,
      automation: {
        n8n_triggered:
          n8nTriggered,
        attendance_recorded_n8n_triggered:
          attendanceRecordedN8nTriggered,
        low_attendance_count:
          lowAttendanceStudents.length,
        n8n_errors:
          n8nErrors,
        threshold:
          ATTENDANCE_THRESHOLD
      }
    });
  } catch (error) {
    console.error(
      "POST /api/attendance error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to save attendance."
      },
      { status: 500 }
    );
  }
}