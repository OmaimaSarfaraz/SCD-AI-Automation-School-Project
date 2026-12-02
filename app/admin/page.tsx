"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type Application = {
  id: number;
  student_name: string;
  class_applied_for: string;
  admission_status: string;
};

export default function AdminPage() {
  const router = useRouter();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const {
        data: { user },
      } = await supabaseBrowser.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      setUserEmail(user.email || "");

      const { data, error } = await supabaseBrowser
        .from("admission_applications")
        .select(
          "id, student_name, class_applied_for, admission_status"
        )
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Dashboard error:", error);
      } else {
        setApplications(data || []);
      }

      setLoading(false);
    }

    loadDashboard();
  }, [router]);

  const pendingCount = applications.filter(
    (application) =>
      application.admission_status === "Pending"
  ).length;

  const approvedCount = applications.filter(
    (application) =>
      application.admission_status === "Approved"
  ).length;

  const rejectedCount = applications.filter(
    (application) =>
      application.admission_status === "Rejected"
  ).length;

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">
          Loading dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100">

      <header className="border-b bg-white">
        <div className="flex items-center justify-between px-8 py-6">

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              School Admin Dashboard
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              {userEmail}
            </p>
          </div>

        </div>
      </header>

      <section className="px-8 py-8">

        {/* Statistics */}

        <div className="grid gap-5 md:grid-cols-4">

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Total Applications
            </p>

            <p className="mt-2 text-3xl font-bold text-gray-900">
              {applications.length}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Pending
            </p>

            <p className="mt-2 text-3xl font-bold text-amber-600">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Approved
            </p>

            <p className="mt-2 text-3xl font-bold text-green-600">
              {approvedCount}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Rejected
            </p>

            <p className="mt-2 text-3xl font-bold text-red-600">
              {rejectedCount}
            </p>
          </div>

        </div>

        {/* Management Modules */}

        <div className="mt-8">

          <h2 className="text-xl font-bold text-gray-900">
            School Management
          </h2>

          <p className="mt-1 text-sm text-gray-600">
            Select a module to manage the school system.
          </p>

          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">

            <Link
              href="/admin/admissions"
              className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h3 className="text-lg font-bold text-gray-900">
                Admission Applications
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                View and review applications submitted by
                parents and students.
              </p>

              <span className="mt-4 inline-block text-sm font-semibold text-blue-700">
                View Applications →
              </span>
            </Link>

            <Link
              href="/admin/announcements"
              className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h3 className="text-lg font-bold text-gray-900">
                Announcements
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Create and manage school announcements and
                notices.
              </p>

              <span className="mt-4 inline-block text-sm font-semibold text-blue-700">
                Manage Announcements →
              </span>
            </Link>

            <Link
              href="/admin/holidays"
              className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h3 className="text-lg font-bold text-gray-900">
                Holidays
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Manage the school holiday calendar and
                important dates.
              </p>

              <span className="mt-4 inline-block text-sm font-semibold text-blue-700">
                Manage Holidays →
              </span>
            </Link>

            <Link
              href="/admin/attendance"
              className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h3 className="text-lg font-bold text-gray-900">
                Attendance Management
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Record student attendance and view attendance
                summaries.
              </p>

              <span className="mt-4 inline-block text-sm font-semibold text-blue-700">
                Manage Attendance →
              </span>
            </Link>

            <Link
              href="/admin/fees"
              className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h3 className="text-lg font-bold text-gray-900">
                Fees Management
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Manage student fee records, payments, and
                outstanding amounts.
              </p>

              <span className="mt-4 inline-block text-sm font-semibold text-blue-700">
                Manage Fees →
              </span>
            </Link>

            <Link
              href="/admin/leave"
              className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h3 className="text-lg font-bold text-gray-900">
                Leave Management
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Review and approve or reject student leave
                requests.
              </p>

              <span className="mt-4 inline-block text-sm font-semibold text-blue-700">
                Manage Leave →
              </span>
            </Link>

            <Link
              href="/admin/notifications"
              className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h3 className="text-lg font-bold text-gray-900">
                Notifications
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                View and manage school system notifications.
              </p>

              <span className="mt-4 inline-block text-sm font-semibold text-blue-700">
                View Notifications →
              </span>
            </Link>

            <Link
              href="/admin/teacher-assistant"
              className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h3 className="text-lg font-bold text-gray-900">
                AI Teacher Assistant
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Generate syllabus-based lesson plans, activities,
                questions, quizzes, and homework.
              </p>

              <span className="mt-4 inline-block text-sm font-semibold text-purple-700">
                Open Teacher Assistant →
              </span>
            </Link>

          </div>

        </div>

        {/* Recent Applications */}

        <div className="mt-8 rounded-2xl bg-white p-7 shadow-sm">

          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Recent Applications
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Latest admission applications submitted to
                the school.
              </p>
            </div>

            <Link
              href="/admin/admissions"
              className="text-sm font-semibold text-blue-700 hover:underline"
            >
              View All →
            </Link>
          </div>

          {applications.length === 0 ? (
            <p className="mt-5 text-sm text-gray-500">
              No admission applications have been submitted
              yet.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">

              <table className="w-full min-w-[600px] text-left text-sm">

                <thead>
                  <tr className="border-b text-gray-500">

                    <th className="px-4 py-3 font-medium">
                      Student
                    </th>

                    <th className="px-4 py-3 font-medium">
                      Class
                    </th>

                    <th className="px-4 py-3 font-medium">
                      Status
                    </th>

                  </tr>
                </thead>

                <tbody>

                  {applications
                    .slice(0, 5)
                    .map((application) => (

                      <tr
                        key={application.id}
                        className="border-b last:border-0"
                      >

                        <td className="px-4 py-4 font-medium text-gray-900">
                          {application.student_name}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {application.class_applied_for}
                        </td>

                        <td className="px-4 py-4">

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              application.admission_status ===
                              "Approved"
                                ? "bg-green-50 text-green-700"
                                : application.admission_status ===
                                  "Rejected"
                                ? "bg-red-50 text-red-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {application.admission_status}
                          </span>

                        </td>

                      </tr>

                    ))}

                </tbody>

              </table>

            </div>
          )}

        </div>

      </section>

    </main>
  );
}