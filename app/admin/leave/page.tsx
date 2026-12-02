"use client";

import { useEffect, useState } from "react";

type Student = {
  id: number;
  student_name: string;
  father_name: string | null;
  admission_no: string | null;
  class_id: number;
  section: string | null;
  status: string;
};

type LeaveRequest = {
  id: number;
  student_id: number | null;
  applicant_name: string | null;
  leave_type: string | null;
  reason: string | null;
  start_date: string;
  end_date: string;
  status: string;
  approved_by: string | null;
  decision_date: string | null;
  management_remarks: string | null;

  students: {
    student_name: string;
    father_name: string | null;
    admission_no: string | null;
    section: string | null;
  } | null;
};

export default function AdminLeavePage() {
  const [students, setStudents] =
    useState<Student[]>([]);

  const [requests, setRequests] =
    useState<LeaveRequest[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [studentsLoading, setStudentsLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [selectedStudent, setSelectedStudent] =
    useState("");

  const [applicantName, setApplicantName] =
    useState("");

  const [leaveType, setLeaveType] =
    useState("");

  const [reason, setReason] =
    useState("");

  const [startDate, setStartDate] =
    useState("");

  const [endDate, setEndDate] =
    useState("");

  /*
   * Load existing leave requests.
   */
  useEffect(() => {
    loadRequests();
  }, []);

  /*
   * Load students from public.students.
   */
  useEffect(() => {
    loadStudents();
  }, []);

  async function loadStudents() {
    setStudentsLoading(true);

    try {
      const response =
        await fetch(
          "/api/leave?students=true"
        );

      const data =
        await response.json();

      if (!response.ok) {
        alert(
          data.error ||
            "Failed to load students."
        );

        setStudents([]);
        return;
      }

      setStudents(data || []);
    } catch (error) {
      console.error(error);

      alert(
        "Failed to load students."
      );

      setStudents([]);
    } finally {
      setStudentsLoading(false);
    }
  }

  async function loadRequests() {
    setLoading(true);

    try {
      const response =
        await fetch("/api/leave");

      const data =
        await response.json();

      if (response.ok) {
        setRequests(data);
      } else {
        alert(
          data.error ||
            "Failed to load leave requests."
        );
      }
    } catch (error) {
      console.error(error);

      alert(
        "Failed to load leave requests."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleStudentChange(
    studentId: string
  ) {
    setSelectedStudent(studentId);

    const student =
      students.find(
        (item) =>
          String(item.id) ===
          studentId
      );

    if (student) {
      setApplicantName(
        student.student_name
      );
    } else {
      setApplicantName("");
    }
  }

  async function submitLeave() {
    if (!selectedStudent) {
      alert(
        "Please select a student."
      );
      return;
    }

    if (!startDate || !endDate) {
      alert(
        "Please select start and end dates."
      );
      return;
    }

    if (
      new Date(endDate) <
      new Date(startDate)
    ) {
      alert(
        "End date cannot be before start date."
      );
      return;
    }

    setSubmitting(true);

    try {
      const response =
        await fetch("/api/leave", {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify({
            student_id:
              Number(selectedStudent),

            applicant_name:
              applicantName || null,

            leave_type:
              leaveType || null,

            reason:
              reason || null,

            start_date:
              startDate,

            end_date:
              endDate
          })
        });

      const data =
        await response.json();

      if (!response.ok) {
        alert(
          data.error ||
            "Failed to submit leave."
        );
        return;
      }

      alert(
        "Leave application submitted successfully."
      );

      /*
       * Reset form.
       */
      setSelectedStudent("");
      setApplicantName("");
      setLeaveType("");
      setReason("");
      setStartDate("");
      setEndDate("");

      /*
       * Refresh request table.
       */
      await loadRequests();
    } catch (error) {
      console.error(error);

      alert(
        "Failed to submit leave application."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(
    id: number,
    status: string
  ) {
    const remarks =
      window.prompt(
        "Management remarks (optional):"
      );

    const approvedBy =
      status === "Approved" ||
      status === "Rejected"
        ? window.prompt(
            "Approved/Reviewed by:"
          ) || "Management"
        : "";

    const response =
      await fetch("/api/leave", {
        method: "PATCH",
        headers: {
          "Content-Type":
            "application/json"
        },
        body: JSON.stringify({
          id,
          status,
          approved_by: approvedBy,
          management_remarks:
            remarks || null
        })
      });

    const data =
      await response.json();

    if (!response.ok) {
      alert(
        data.error ||
          "Failed to update request."
      );
      return;
    }

    await loadRequests();
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-7xl">

        <h1 className="mb-2 text-3xl font-bold">
          Leave Management
        </h1>

        <p className="mb-8 text-gray-600">
          Submit, review and manage student
          leave requests.
        </p>

        {/* NEW LEAVE APPLICATION */}
        <div className="mb-8 rounded-xl bg-white p-6 shadow">

          <h2 className="mb-6 text-xl font-semibold">
            New Leave Application
          </h2>

          <div className="grid gap-4 md:grid-cols-2">

            {/* STUDENT DROPDOWN */}
            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Select Student
              </label>

              <select
                value={selectedStudent}
                onChange={(e) =>
                  handleStudentChange(
                    e.target.value
                  )
                }
                disabled={studentsLoading}
                className="w-full rounded-lg border border-gray-300 p-3"
              >
                <option value="">
                  {studentsLoading
                    ? "Loading students..."
                    : "Select Student"}
                </option>

                {students.map(
                  (student) => (
                    <option
                      key={student.id}
                      value={student.id}
                    >
                      {student.student_name}
                      {student.admission_no
                        ? ` — ${student.admission_no}`
                        : ""}
                      {student.section
                        ? ` — ${student.section}`
                        : ""}
                    </option>
                  )
                )}
              </select>

              {!studentsLoading &&
                students.length === 0 && (
                  <p className="mt-2 text-sm text-red-600">
                    No active students were
                    found in public.students.
                  </p>
                )}
            </div>

            {/* APPLICANT */}
            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Applicant Name
              </label>

              <input
                type="text"
                value={applicantName}
                onChange={(e) =>
                  setApplicantName(
                    e.target.value
                  )
                }
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Applicant name"
              />
            </div>

            {/* LEAVE TYPE */}
            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Leave Type
              </label>

              <select
                value={leaveType}
                onChange={(e) =>
                  setLeaveType(
                    e.target.value
                  )
                }
                className="w-full rounded-lg border border-gray-300 p-3"
              >
                <option value="">
                  Select Leave Type
                </option>

                <option value="Sick">
                  Sick
                </option>

                <option value="Casual">
                  Casual
                </option>

                <option value="Emergency">
                  Emergency
                </option>

                <option value="Other">
                  Other
                </option>
              </select>
            </div>

            {/* START DATE */}
            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Start Date
              </label>

              <input
                type="date"
                value={startDate}
                onChange={(e) =>
                  setStartDate(
                    e.target.value
                  )
                }
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            {/* END DATE */}
            <div>
              <label className="mb-2 block font-medium text-gray-700">
                End Date
              </label>

              <input
                type="date"
                value={endDate}
                onChange={(e) =>
                  setEndDate(
                    e.target.value
                  )
                }
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            {/* REASON */}
            <div className="md:col-span-2">
              <label className="mb-2 block font-medium text-gray-700">
                Reason
              </label>

              <textarea
                value={reason}
                onChange={(e) =>
                  setReason(
                    e.target.value
                  )
                }
                rows={4}
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Enter reason for leave..."
              />
            </div>

          </div>

          <div className="mt-6">
            <button
              onClick={submitLeave}
              disabled={
                submitting ||
                studentsLoading
              }
              className="rounded-lg bg-black px-6 py-3 font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Submitting..."
                : "Submit Leave Application"}
            </button>
          </div>

        </div>

        {/* EXISTING REQUESTS */}
        <div className="rounded-xl bg-white p-6 shadow">

          <h2 className="mb-6 text-xl font-semibold">
            Leave Requests
          </h2>

          {loading ? (
            <p>
              Loading leave requests...
            </p>
          ) : requests.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No leave requests found.
            </p>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full border-collapse text-left">

                <thead>
                  <tr className="border-b">
                    <th className="p-3">
                      Student
                    </th>

                    <th className="p-3">
                      Applicant
                    </th>

                    <th className="p-3">
                      Leave Type
                    </th>

                    <th className="p-3">
                      Dates
                    </th>

                    <th className="p-3">
                      Reason
                    </th>

                    <th className="p-3">
                      Status
                    </th>

                    <th className="p-3">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>

                  {requests.map(
                    (request) => (
                      <tr
                        key={request.id}
                        className="border-b align-top"
                      >

                        <td className="p-3">
                          <div className="font-medium">
                            {request.students
                              ?.student_name ||
                              request.applicant_name ||
                              "N/A"}
                          </div>

                          {request.students
                            ?.admission_no && (
                            <div className="text-sm text-gray-500">
                              {
                                request
                                  .students
                                  .admission_no
                              }
                            </div>
                          )}
                        </td>

                        <td className="p-3">
                          {request.applicant_name ||
                            "-"}
                        </td>

                        <td className="p-3">
                          {request.leave_type ||
                            "-"}
                        </td>

                        <td className="p-3">
                          {request.start_date}
                          <br />
                          to
                          <br />
                          {request.end_date}
                        </td>

                        <td className="max-w-xs p-3">
                          {request.reason ||
                            "-"}
                        </td>

                        <td className="p-3 font-medium">
                          {request.status}
                        </td>

                        <td className="p-3">

                          {request.status ===
                          "Pending" ? (
                            <div className="flex gap-2">

                              <button
                                onClick={() =>
                                  updateStatus(
                                    request.id,
                                    "Approved"
                                  )
                                }
                                className="rounded-lg bg-green-600 px-3 py-2 text-sm text-white hover:bg-green-700"
                              >
                                Approve
                              </button>

                              <button
                                onClick={() =>
                                  updateStatus(
                                    request.id,
                                    "Rejected"
                                  )
                                }
                                className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
                              >
                                Reject
                              </button>

                            </div>
                          ) : (
                            <div className="text-sm text-gray-500">
                              {request.decision_date
                                ? `Decision: ${request.decision_date}`
                                : "Processed"}
                            </div>
                          )}

                        </td>

                      </tr>
                    )
                  )}

                </tbody>

              </table>

            </div>
          )}

        </div>

      </div>
    </main>
  );
}