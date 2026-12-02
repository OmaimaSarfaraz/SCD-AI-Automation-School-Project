import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { sendToN8n } from "@/lib/n8n";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } =
      new URL(request.url);

    /*
     * GET /api/leave?students=true
     *
     * Used by the leave application form to
     * populate the student dropdown.
     */
    if (
      searchParams.get("students") === "true"
    ) {
      const { data, error } =
        await supabaseServer
          .from("students")
          .select(`
            id,
            student_name,
            father_name,
            admission_no,
            class_id,
            section,
            status
          `)
          .order("student_name", {
            ascending: true
          });

      if (error) {
        console.error(
          "Leave student query error:",
          error
        );

        return NextResponse.json(
          {
            error: error.message
          },
          { status: 500 }
        );
      }

      /*
       * Normalize status so Active / active /
       * ACTIVE all work.
       */
      const students = (data || [])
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

      return NextResponse.json(students);
    }

    /*
     * Normal leave-request listing.
     */
    const {
      data,
      error
    } = await supabaseServer
      .from("leave_requests")
      .select(`
        id,
        student_id,
        applicant_name,
        leave_type,
        reason,
        start_date,
        end_date,
        status,
        approved_by,
        decision_date,
        management_remarks,
        ai_generated_application,
        created_at,
        students (
          student_name,
          father_name,
          admission_no,
          class_id,
          section
        )
      `)
      .order("created_at", {
        ascending: false
      });

    if (error) {
      return NextResponse.json(
        {
          error: error.message
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      data || []
    );
  } catch (error) {
    console.error(
      "GET /api/leave error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to load leave data."
      },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest
) {
  try {
    const body =
      await request.json();

    const {
      student_id,
      applicant_name,
      leave_type,
      reason,
      start_date,
      end_date,
      ai_generated_application
    } = body;

    if (!student_id) {
      return NextResponse.json(
        {
          error:
            "Please select a student."
        },
        { status: 400 }
      );
    }

    if (!start_date || !end_date) {
      return NextResponse.json(
        {
          error:
            "Start date and end date are required."
        },
        { status: 400 }
      );
    }

    if (
      new Date(end_date) <
      new Date(start_date)
    ) {
      return NextResponse.json(
        {
          error:
            "End date cannot be before start date."
        },
        { status: 400 }
      );
    }

    /*
     * Verify the selected student actually
     * exists and is active.
     */
    const {
      data: student,
      error: studentError
    } = await supabaseServer
      .from("students")
      .select(`
        id,
        student_name,
        father_name,
        admission_no,
        class_id,
        section,
        status
      `)
      .eq("id", student_id)
      .maybeSingle();

    if (studentError) {
      return NextResponse.json(
        {
          error:
            studentError.message
        },
        { status: 500 }
      );
    }

    if (!student) {
      return NextResponse.json(
        {
          error:
            "Selected student was not found."
        },
        { status: 400 }
      );
    }

    const studentStatus =
      String(student.status || "")
        .trim()
        .toLowerCase();

    if (
      studentStatus &&
      studentStatus !== "active"
    ) {
      return NextResponse.json(
        {
          error:
            "Selected student is not active."
        },
        { status: 400 }
      );
    }

    const { data, error } =
      await supabaseServer
        .from("leave_requests")
        .insert({
          student_id:
            Number(student_id),

          applicant_name:
            applicant_name ||
            student.student_name,

          leave_type:
            leave_type || null,

          reason:
            reason || null,

          start_date,

          end_date,

          status: "Pending",

          ai_generated_application:
            ai_generated_application ||
            null
        })
        .select()
        .single();

    if (error) {
      return NextResponse.json(
        {
          error: error.message
        },
        { status: 500 }
      );
    }

    try {
      await sendToN8n({
        event: "leave_submitted",
        leave_request_id: data.id,
        student_id: data.student_id,
        student_name: student.student_name,
        applicant_name: data.applicant_name,
        leave_type: data.leave_type,
        reason: data.reason,
        start_date: data.start_date,
        end_date: data.end_date,
        status: data.status,
      });
    } catch (n8nError) {
      console.error("n8n leave submission notification failed:", n8nError);
    }

    return NextResponse.json(
      data
    );
  } catch (error) {
    console.error(
      "POST /api/leave error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to submit leave request."
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest
) {
  try {
    const body =
      await request.json();

    const {
      id,
      status,
      approved_by,
      management_remarks
    } = body;

    if (!id || !status) {
      return NextResponse.json(
        {
          error:
            "Leave request ID and status are required."
        },
        { status: 400 }
      );
    }

    if (
      ![
        "Approved",
        "Rejected",
        "Pending"
      ].includes(status)
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid leave status."
        },
        { status: 400 }
      );
    }

    const {
      data,
      error
    } = await supabaseServer
      .from("leave_requests")
      .update({
        status,

        approved_by:
          status === "Pending"
            ? null
            : approved_by ||
              "Management",

        decision_date:
          status === "Pending"
            ? null
            : new Date()
                .toISOString()
                .split("T")[0],

        management_remarks:
          management_remarks || null
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        {
          error: error.message
        },
        { status: 500 }
      );
    }

    if (data.status === "Approved" || data.status === "Rejected") {
      try {
        await sendToN8n({
          event: "leave_decision",
          leave_request_id: data.id,
          student_id: data.student_id,
          applicant_name: data.applicant_name,
          leave_type: data.leave_type,
          reason: data.reason,
          start_date: data.start_date,
          end_date: data.end_date,
          status: data.status,
          approved_by: data.approved_by,
          decision_date: data.decision_date,
          management_remarks: data.management_remarks,
        });
      } catch (n8nError) {
        console.error("n8n leave decision notification failed:", n8nError);
      }
    }

    return NextResponse.json(
      data
    );
  } catch (error) {
    console.error(
      "PATCH /api/leave error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to update leave request."
      },
      { status: 500 }
    );
  }
}