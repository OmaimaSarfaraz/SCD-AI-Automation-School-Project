"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import Navbar from "@/components/Navbar";

type Student = {
  id: number;
  student_name: string;
  admission_no: string | null;
};

export default function LeavePage() {
  const [students, setStudents] = useState<Student[]>([]);

  const [studentId, setStudentId] = useState("");
  const [applicantName, setApplicantName] = useState("");
  const [leaveType, setLeaveType] = useState("Sick Leave");
  const [reason, setReason] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState("");

  useEffect(() => {
    loadStudents();
  }, []);

  
async function loadStudents() {
  setStudentsLoading(true);
  setStudentsError("");

  try {
    const response = await fetch("/api/leave?students=true", {
      method: "GET",
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Unable to load students."
      );
    }

    if (!Array.isArray(data)) {
      throw new Error("Unexpected response while loading students.");
    }

    setStudents(data);
  } catch (error) {
    console.error("Failed to load leave-form students:", error);

    setStudentsError(
      error instanceof Error
        ? error.message
        : "Unable to load students. Please try again."
    );
  } finally {
    setStudentsLoading(false);
  }
}


  async function submitLeave(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const response = await fetch("/api/leave", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        student_id: studentId
          ? Number(studentId)
          : null,
        applicant_name: applicantName,
        leave_type: leaveType,
        reason,
        start_date: startDate,
        end_date: endDate,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(
        data.error || "Failed to submit leave request."
      );

      setLoading(false);
      return;
    }

    setMessage(
      "Leave request submitted successfully. Status: Pending."
    );

    setApplicantName("");
    setReason("");
    setStartDate("");
    setEndDate("");

    setLoading(false);
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-100 p-8">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-2 text-3xl font-bold">
            Leave Application
          </h1>

          <p className="mb-8 text-gray-600">
            Submit a leave request for a student.
          </p>

          <div className="rounded-xl bg-white p-6 shadow">
            <form
              onSubmit={submitLeave}
              className="space-y-5"
            >
              <div>
                <label className="mb-1 block font-medium">
                  Student
                </label>

<select
  value={studentId}
  onChange={(e) => setStudentId(e.target.value)}
  className="w-full rounded-lg border p-3"
  required
  disabled={studentsLoading || students.length === 0}
>
  <option value="">
    {studentsLoading
      ? "Loading students..."
      : students.length === 0
        ? "No students available"
        : "Select student"}
  </option>

  {students.map((student) => (
    <option key={student.id} value={student.id}>
      {student.student_name}
      {student.admission_no
        ? ` - ${student.admission_no}`
        : ""}
    </option>
  ))}
</select>

{studentsError && (
  <div className="mt-2 text-sm text-red-600">
    {studentsError}
    <button
      type="button"
      onClick={loadStudents}
      className="ml-2 underline"
    >
      Try again
    </button>
  </div>
)}

              </div>

              <div>
                <label className="mb-1 block font-medium">
                  Applicant Name
                </label>

                <input
                  type="text"
                  value={applicantName}
                  onChange={(e) =>
                    setApplicantName(e.target.value)
                  }
                  placeholder="Parent/Guardian name"
                  className="w-full rounded-lg border p-3"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block font-medium">
                  Leave Type
                </label>

                <select
                  value={leaveType}
                  onChange={(e) =>
                    setLeaveType(e.target.value)
                  }
                  className="w-full rounded-lg border p-3"
                >
                  <option>Sick Leave</option>
                  <option>Casual Leave</option>
                  <option>Family Emergency</option>
                  <option>Medical Appointment</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-medium">
                  Reason
                </label>

                <textarea
                  value={reason}
                  onChange={(e) =>
                    setReason(e.target.value)
                  }
                  placeholder="Enter reason for leave"
                  rows={4}
                  className="w-full rounded-lg border p-3"
                  required
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium">
                    Start Date
                  </label>

                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) =>
                      setStartDate(e.target.value)
                    }
                    className="w-full rounded-lg border p-3"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block font-medium">
                    End Date
                  </label>

                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) =>
                      setEndDate(e.target.value)
                    }
                    className="w-full rounded-lg border p-3"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading
                  ? "Submitting..."
                  : "Submit Leave Request"}
              </button>
            </form>

            {message && (
              <div className="mt-5 rounded-lg bg-gray-100 p-4">
                {message}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}