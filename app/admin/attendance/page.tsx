"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type ClassItem = {
  id: number;
  class_name: string;
  section: string | null;
  academic_year: string;
};

type AttendanceRecord = {
  id: number;
  student_id: number;
  attendance_date: string;
  status: string;
  remarks: string | null;
};

type Student = {
  id: number;
  student_name: string;
  father_name: string | null;
  class_id: number;
  section: string | null;
  admission_no: string | null;
  status: string;
  attendance: AttendanceRecord | null;
};

type SummaryStudent = {
  id: number;
  student_name: string;
  father_name: string | null;
  section: string | null;
  admission_no: string | null;
  present: number;
  absent: number;
  leave: number;
  total: number;
  percentage: number;
  belowThreshold: boolean;
};

export default function AttendancePage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [summary, setSummary] = useState<SummaryStudent[]>([]);

  const [classId, setClassId] = useState("");
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info"
  >("info");

  useEffect(() => {
    loadClasses();
  }, []);

  async function loadClasses() {
    const { data, error } = await supabaseBrowser
      .from("classes")
      .select("*")
      .order("class_name", { ascending: true });

    if (error) {
      setMessage(error.message);
      setMessageType("error");
      return;
    }

    setClasses(data || []);
  }

  async function loadAttendance() {
    if (!classId || !date) {
      setStudents([]);
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/attendance?classId=${classId}&date=${date}`
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Failed to load attendance.");
        setMessageType("error");
        setStudents([]);
        return;
      }

      setStudents(data);
    } catch (error) {
      console.error(error);

      setMessage("Failed to load attendance.");
      setMessageType("error");
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAttendance();
  }, [classId, date]);

  /*
   * IMPORTANT:
   * Changing a student's status only updates local state.
   * It does NOT save to Supabase or trigger n8n.
   */
  function updateStudentStatus(
    studentId: number,
    status: string
  ) {
    setStudents((current) =>
      current.map((student) =>
        student.id === studentId
          ? {
              ...student,
              attendance: {
                id: student.attendance?.id || 0,
                student_id: student.id,
                attendance_date: date,
                status,
                remarks:
                  student.attendance?.remarks || null
              }
            }
          : student
      )
    );
  }

  /*
   * Remarks also stay in local state until
   * the teacher clicks Save Attendance.
   */
  function updateStudentRemarks(
    studentId: number,
    remarks: string
  ) {
    setStudents((current) =>
      current.map((student) =>
        student.id === studentId
          ? {
              ...student,
              attendance: {
                id: student.attendance?.id || 0,
                student_id: student.id,
                attendance_date: date,
                status:
                  student.attendance?.status || "",
                remarks
              }
            }
          : student
      )
    );
  }

  /*
   * SAVE THE COMPLETE CLASS ATTENDANCE
   *
   * This is the ONLY place where the POST API is called.
   */
  async function saveAllAttendance() {
    if (!classId) {
      setMessage("Please select a class first.");
      setMessageType("error");
      return;
    }

    if (!date) {
      setMessage("Please select an attendance date.");
      setMessageType("error");
      return;
    }

    if (students.length === 0) {
      setMessage("No students found for this class.");
      setMessageType("error");
      return;
    }

    /*
     * Make sure every student has a status.
     */
    const incompleteStudents = students.filter(
      (student) =>
        !student.attendance?.status ||
        !["Present", "Absent", "Leave"].includes(
          student.attendance.status
        )
    );

    if (incompleteStudents.length > 0) {
      const names = incompleteStudents
        .slice(0, 5)
        .map((student) => student.student_name)
        .join(", ");

      const extra =
        incompleteStudents.length > 5
          ? ` and ${incompleteStudents.length - 5} more`
          : "";

      setMessage(
        `Please mark attendance for all students before saving. Missing: ${names}${extra}.`
      );
      setMessageType("error");
      return;
    }

    setSaving(true);
    setMessage("");
    setMessageType("info");

    try {
      const attendance = students.map((student) => ({
        student_id: student.id,
        status: student.attendance!.status,
        remarks: student.attendance?.remarks || ""
      }));

      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          class_id: Number(classId),
          attendance_date: date,
          attendance
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.error || "Failed to save attendance."
        );
        setMessageType("error");
        return;
      }

      /*
       * Refresh attendance records from database
       * so the UI reflects exactly what was saved.
       */
      await loadAttendance();

      /*
       * Clear old summary because attendance has changed.
       */
      setSummary([]);

      if (
        data.automation?.n8n_triggered &&
        data.automation?.low_attendance_count > 0
      ) {
        setMessage(
          `Attendance saved successfully. ${data.automation.low_attendance_count} low-attendance automation event(s) triggered.`
        );
      } else {
        setMessage(
          "Attendance saved successfully. No students are below the attendance threshold."
        );
      }

      setMessageType("success");

      console.log(
        "Attendance save response:",
        data
      );
    } catch (error) {
      console.error(error);

      setMessage(
        "Failed to save attendance. Please try again."
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  }

  async function loadSummary() {
    if (!classId) {
      setMessage("Please select a class first.");
      setMessageType("error");
      return;
    }

    setSummaryLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/attendance/summary?classId=${classId}`
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.error || "Failed to load summary."
        );
        setMessageType("error");
        return;
      }

      setSummary(data);
    } catch (error) {
      console.error(error);

      setMessage(
        "Failed to load attendance summary."
      );
      setMessageType("error");
    } finally {
      setSummaryLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">

        {/* PAGE HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Attendance Management
          </h1>

          <p className="mt-2 text-gray-600">
            Mark the complete class attendance and save it
            once when finished.
          </p>
        </div>

        {/* CLASS + DATE */}
        <div className="mb-6 rounded-xl bg-white p-6 shadow">
          <div className="grid gap-4 md:grid-cols-2">

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Select Class
              </label>

              <select
                value={classId}
                onChange={(e) => {
                  setClassId(e.target.value);
                  setSummary([]);
                  setMessage("");
                }}
                className="w-full rounded-lg border border-gray-300 p-3"
              >
                <option value="">
                  Select Class
                </option>

                {classes.map((item) => (
                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.class_name}
                    {item.section
                      ? ` - ${item.section}`
                      : ""}{" "}
                    ({item.academic_year})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Attendance Date
              </label>

              <input
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setSummary([]);
                  setMessage("");
                }}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

          </div>
        </div>

        {/* MESSAGE */}
        {message && (
          <div
            className={`mb-6 rounded-lg p-4 ${
              messageType === "success"
                ? "bg-green-50 text-green-700"
                : messageType === "error"
                ? "bg-red-50 text-red-700"
                : "bg-blue-50 text-blue-700"
            }`}
          >
            {message}
          </div>
        )}

        {/* ATTENDANCE TABLE */}
        {loading ? (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            Loading students...
          </div>
        ) : classId && students.length > 0 ? (
          <div className="rounded-xl bg-white p-6 shadow">

            <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  Daily Attendance
                </h2>

                <p className="text-sm text-gray-500">
                  Date: {date}
                </p>
              </div>

              <div className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-600">
                {students.filter(
                  (student) =>
                    student.attendance?.status
                ).length}{" "}
                / {students.length} marked
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b text-left">
                    <th className="p-3">
                      Student
                    </th>

                    <th className="p-3">
                      Admission No.
                    </th>

                    <th className="p-3">
                      Section
                    </th>

                    <th className="p-3">
                      Status
                    </th>

                    <th className="p-3">
                      Remarks
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr
                      key={student.id}
                      className="border-b"
                    >
                      <td className="p-3 font-medium">
                        {student.student_name}
                      </td>

                      <td className="p-3">
                        {student.admission_no || "-"}
                      </td>

                      <td className="p-3">
                        {student.section || "-"}
                      </td>

                      <td className="p-3">
                        <select
                          value={
                            student.attendance?.status ||
                            ""
                          }
                          onChange={(e) =>
                            updateStudentStatus(
                              student.id,
                              e.target.value
                            )
                          }
                          className="rounded-lg border border-gray-300 p-2"
                        >
                          <option value="">
                            Select
                          </option>

                          <option value="Present">
                            Present
                          </option>

                          <option value="Absent">
                            Absent
                          </option>

                          <option value="Leave">
                            Leave
                          </option>
                        </select>
                      </td>

                      <td className="p-3">
                        <input
                          type="text"
                          value={
                            student.attendance?.remarks ||
                            ""
                          }
                          onChange={(e) =>
                            updateStudentRemarks(
                              student.id,
                              e.target.value
                            )
                          }
                          placeholder="Optional"
                          className="w-full rounded-lg border border-gray-300 p-2"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* SAVE BUTTON */}
            <div className="mt-6 flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">

              <div className="text-sm text-gray-500">
                Mark all students before saving. The
                attendance automation runs after this
                button is clicked.
              </div>

              <button
                onClick={saveAllAttendance}
                disabled={saving}
                className="rounded-lg bg-black px-6 py-3 font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving Attendance..."
                  : "Save Attendance"}
              </button>

            </div>
          </div>
        ) : classId ? (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            No active students found for this class.
          </div>
        ) : (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            Select a class to mark attendance.
          </div>
        )}

        {/* SUMMARY BUTTON */}
        {classId && (
          <div className="mt-8">
            <button
              onClick={loadSummary}
              disabled={summaryLoading}
              className="rounded-lg bg-purple-600 px-5 py-3 font-medium text-white hover:bg-purple-700 disabled:opacity-50"
            >
              {summaryLoading
                ? "Loading..."
                : "View Attendance Summary"}
            </button>
          </div>
        )}

        {/* SUMMARY */}
        {summary.length > 0 && (
          <div className="mt-6 rounded-xl bg-white p-6 shadow">

            <h2 className="mb-4 text-xl font-semibold">
              Attendance Summary
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b text-left">
                    <th className="p-3">
                      Student
                    </th>

                    <th className="p-3">
                      Present
                    </th>

                    <th className="p-3">
                      Absent
                    </th>

                    <th className="p-3">
                      Leave
                    </th>

                    <th className="p-3">
                      Total
                    </th>

                    <th className="p-3">
                      Attendance %
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {summary.map((student) => (
                    <tr
                      key={student.id}
                      className="border-b"
                    >
                      <td className="p-3 font-medium">
                        {student.student_name}
                      </td>

                      <td className="p-3">
                        {student.present}
                      </td>

                      <td className="p-3">
                        {student.absent}
                      </td>

                      <td className="p-3">
                        {student.leave}
                      </td>

                      <td className="p-3">
                        {student.total}
                      </td>

                      <td
                        className={`p-3 font-semibold ${
                          student.belowThreshold
                            ? "text-red-600"
                            : "text-green-600"
                        }`}
                      >
                        {student.percentage}%

                        {student.belowThreshold &&
                          " — Below Threshold"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        )}

      </div>
    </main>
  );
}