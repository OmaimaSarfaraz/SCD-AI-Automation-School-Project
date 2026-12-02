"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type Student = {
  id: number;
  student_name: string;
  father_name: string | null;
  admission_no: string | null;
};

type FeeRecord = {
  id: number;
  student_id: number;
  fee_month: string;
  fee_year: number;
  amount_due: number;
  amount_paid: number;
  due_date: string | null;
  payment_date: string | null;
  status: string;
  remarks: string | null;
  students: {
    student_name: string;
    father_name: string | null;
    admission_no: string | null;
  } | null;
};

type Summary = {
  totalRecords: number;
  totalDue: number;
  totalPaid: number;
  totalOutstanding: number;
  paidCount: number;
  partialCount: number;
  unpaidCount: number;
  overdueCount: number;
};

export default function FeesPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);

  const [studentId, setStudentId] = useState("");
  const [month, setMonth] = useState("October");
  const [year, setYear] = useState("2026");
  const [amountDue, setAmountDue] = useState("4000");
  const [amountPaid, setAmountPaid] = useState("0");
  const [dueDate, setDueDate] = useState("2026-10-10");
  const [paymentDate, setPaymentDate] = useState("");
  const [remarks, setRemarks] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadStudents();
    loadFees();
    loadSummary();
  }, []);

  async function loadStudents() {
    const { data, error } = await supabaseBrowser
      .from("students")
      .select("id,student_name,father_name,admission_no")
      .eq("status", "Active")
      .order("student_name");

    if (!error) {
      setStudents(data || []);
    }
  }

  async function loadFees() {
    const response = await fetch(
      `/api/fees?month=${month}&year=${year}`
    );

    const data = await response.json();

    if (response.ok) {
      setFees(data);
    }
  }

  async function loadSummary() {
    const response = await fetch("/api/fees/summary");

    const data = await response.json();

    if (response.ok) {
      setSummary(data);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const paid = Number(amountPaid);
    const due = Number(amountDue);

    let status = "Unpaid";

    if (paid >= due) {
      status = "Paid";
    } else if (paid > 0) {
      status = "Partial";
    }

    const sessionResult = await supabaseBrowser.auth.getSession();

    const token = sessionResult.data.session?.access_token;

    const response = await fetch("/api/fees", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        student_id: Number(studentId),
        fee_month: month,
        fee_year: Number(year),
        amount_due: due,
        amount_paid: paid,
        due_date: dueDate,
        payment_date: paymentDate || null,
        status,
        remarks
      })
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "Failed to save fee record.");
      setLoading(false);
      return;
    }

    setMessage("Fee record saved successfully.");

    setAmountPaid("0");
    setPaymentDate("");
    setRemarks("");

    await loadFees();
    await loadSummary();

    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-7xl">

        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          Fees Management
        </h1>

        <p className="mb-8 text-gray-600">
          Manage student fees, payments and outstanding amounts.
        </p>

        {summary && (
          <div className="mb-8 grid gap-4 md:grid-cols-4">

            <div className="rounded-xl bg-white p-5 shadow">
              <p className="text-sm text-gray-500">
                Total Due
              </p>
              <p className="mt-2 text-2xl font-bold">
                Rs. {summary.totalDue}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5 shadow">
              <p className="text-sm text-gray-500">
                Total Paid
              </p>
              <p className="mt-2 text-2xl font-bold">
                Rs. {summary.totalPaid}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5 shadow">
              <p className="text-sm text-gray-500">
                Outstanding
              </p>
              <p className="mt-2 text-2xl font-bold">
                Rs. {summary.totalOutstanding}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5 shadow">
              <p className="text-sm text-gray-500">
                Overdue
              </p>
              <p className="mt-2 text-2xl font-bold">
                {summary.overdueCount}
              </p>
            </div>

          </div>
        )}

        <div className="mb-8 rounded-xl bg-white p-6 shadow">

          <h2 className="mb-5 text-xl font-bold">
            Add Fee Record
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 md:grid-cols-2"
          >

            <div>
              <label className="mb-1 block text-sm font-medium">
                Student
              </label>

              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
                className="w-full rounded-lg border p-3"
              >
                <option value="">
                  Select student
                </option>

                {students.map((student) => (
                  <option
                    key={student.id}
                    value={student.id}
                  >
                    {student.student_name}
                    {student.admission_no
                      ? ` - ${student.admission_no}`
                      : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Fee Month
              </label>

              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full rounded-lg border p-3"
              >
                {[
                  "January",
                  "February",
                  "March",
                  "April",
                  "May",
                  "June",
                  "July",
                  "August",
                  "September",
                  "October",
                  "November",
                  "December"
                ].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Fee Year
              </label>

              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Amount Due
              </label>

              <input
                type="number"
                value={amountDue}
                onChange={(e) => setAmountDue(e.target.value)}
                min="0"
                required
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Amount Paid
              </label>

              <input
                type="number"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                min="0"
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Due Date
              </label>

              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Payment Date
              </label>

              <input
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Remarks
              </label>

              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full rounded-lg border p-3"
                placeholder="Optional remarks"
              />
            </div>

            <div className="md:col-span-2">

              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Saving..." : "Save Fee Record"}
              </button>

            </div>

          </form>

          {message && (
            <p className="mt-4 rounded-lg bg-gray-100 p-3">
              {message}
            </p>
          )}

        </div>

        <div className="rounded-xl bg-white p-6 shadow">

          <h2 className="mb-5 text-xl font-bold">
            Fee Records
          </h2>

          <div className="overflow-x-auto">

            <table className="w-full border-collapse text-left">

              <thead>
                <tr className="border-b">
                  <th className="p-3">Student</th>
                  <th className="p-3">Month</th>
                  <th className="p-3">Due</th>
                  <th className="p-3">Paid</th>
                  <th className="p-3">Remaining</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>

              <tbody>

                {fees.map((fee) => {

                  const remaining =
                    Number(fee.amount_due) -
                    Number(fee.amount_paid);

                  return (
                    <tr
                      key={fee.id}
                      className="border-b"
                    >
                      <td className="p-3">
                        {fee.students?.student_name}
                      </td>

                      <td className="p-3">
                        {fee.fee_month} {fee.fee_year}
                      </td>

                      <td className="p-3">
                        Rs. {fee.amount_due}
                      </td>

                      <td className="p-3">
                        Rs. {fee.amount_paid}
                      </td>

                      <td className="p-3">
                        Rs. {Math.max(remaining, 0)}
                      </td>

                      <td className="p-3">
                        {fee.due_date || "-"}
                      </td>

                      <td className="p-3 font-medium">
                        {fee.status}
                      </td>
                    </tr>
                  );
                })}

              </tbody>

            </table>

            {fees.length === 0 && (
              <p className="py-8 text-center text-gray-500">
                No fee records found.
              </p>
            )}

          </div>

        </div>

      </div>
    </main>
  );
}