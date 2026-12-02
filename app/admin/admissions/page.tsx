"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type Application = {
  id: number;
  application_no: string | null;
  student_name: string;
  class_applied_for: string | null;
  admission_status: string | null;
  father_name: string | null;
  mother_name: string | null;
  date_of_birth: string | null;
  gender: string | null;
  parent_email: string | null;
  father_mobile: string | null;
  mother_mobile: string | null;
  present_address: string | null;
  permanent_address: string | null;
  previous_school: string | null;
  previous_class: string | null;
  documents_submitted: string | null;
  ai_review: string | null;
  ai_recommendation: string | null;
};

export default function AdminAdmissionsPage() {
  const router = useRouter();

  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApplication, setSelectedApplication] =
    useState<Application | null>(null);

  const [loading, setLoading] = useState(true);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [decisionLoading, setDecisionLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadApplications();
  }, []);

  async function loadApplications() {
    setLoading(true);

    const { data: userData } = await supabaseBrowser.auth.getUser();

    if (!userData.user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabaseBrowser
      .from("admission_applications")
      .select(`
        id,
        application_no,
        student_name,
        class_applied_for,
        admission_status,
        father_name,
        mother_name,
        date_of_birth,
        gender,
        parent_email,
        father_mobile,
        mother_mobile,
        present_address,
        permanent_address,
        previous_school,
        previous_class,
        documents_submitted,
        ai_review,
        ai_recommendation
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setMessage("Unable to load admission applications.");
      setLoading(false);
      return;
    }

    setApplications(data || []);

    if (data && data.length > 0) {
      setSelectedApplication(data[0]);
    } else {
      setSelectedApplication(null);
    }

    setLoading(false);
  }

  async function runAIReview() {
    if (!selectedApplication) return;

    setReviewLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/admission-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: selectedApplication.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "AI review failed.");
        return;
      }

      setMessage("AI review completed successfully.");

      setSelectedApplication((current) =>
        current
          ? {
              ...current,
              ai_review: result.review,
              ai_recommendation: result.recommendation,
            }
          : current
      );

      setApplications((current) =>
        current.map((application) =>
          application.id === selectedApplication.id
            ? {
                ...application,
                ai_review: result.review,
                ai_recommendation: result.recommendation,
              }
            : application
        )
      );
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong while running the AI review.");
    } finally {
      setReviewLoading(false);
    }
  }

  async function decideAdmission(
    decision: "approved" | "rejected"
  ) {
    if (!selectedApplication || decisionLoading) return;

    const currentStatus = (
      selectedApplication.admission_status || "pending"
    ).toLowerCase();

    if (currentStatus === "approved" || currentStatus === "rejected") {
      setMessage("This application already has a final decision.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${decision} the admission for ${selectedApplication.student_name}?`
    );

    if (!confirmed) return;

    setDecisionLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/admission-decision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: selectedApplication.id,
          decision,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Decision could not be saved.");
        return;
      }

      const updatedApplication: Application = {
        ...selectedApplication,
        ...(result.application || {}),
        admission_status:
          result.application?.admission_status ||
          (decision === "approved" ? "Approved" : "Rejected"),
      };

      setSelectedApplication(updatedApplication);

      setApplications((current) =>
        current.map((application) =>
          application.id === updatedApplication.id
            ? { ...application, ...updatedApplication }
            : application
        )
      );

      setMessage(
        result.n8n_triggered
          ? `Admission ${decision}. n8n event sent.`
          : `Admission ${decision} and saved. n8n delivery was not confirmed.`
      );
    } catch (error) {
      console.error(error);
      setMessage("Unable to submit the admission decision.");
    } finally {
      setDecisionLoading(false);
    }
  }

  async function logout() {
    await supabaseBrowser.auth.signOut();
    router.push("/login");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-gray-600">Loading applications...</p>
      </main>
    );
  }

  const status = (
    selectedApplication?.admission_status || "Pending"
  ).toLowerCase();

  const isFinalDecision =
    status === "approved" || status === "rejected";

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Admission Applications
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Review submitted admission applications.
            </p>
          </div>

          <button
            onClick={logout}
            className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Logout
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-8">
        {message && (
          <div
            role="status"
            className="mb-6 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-800"
          >
            {message}
          </div>
        )}

        {applications.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              No Applications
            </h2>
            <p className="mt-2 text-gray-500">
              No admission applications have been submitted yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <h2 className="mb-4 font-semibold text-gray-900">
                Applications
              </h2>

              <div className="space-y-2">
                {applications.map((application) => {
                  const applicationStatus = (
                    application.admission_status || "Pending"
                  ).toLowerCase();

                  const statusStyle =
                    applicationStatus === "approved"
                      ? "bg-green-100 text-green-800"
                      : applicationStatus === "rejected"
                        ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800";

                  return (
                    <button
                      key={application.id}
                      onClick={() => {
                        setSelectedApplication(application);
                        setMessage("");
                      }}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        selectedApplication?.id === application.id
                          ? "border-blue-600 bg-blue-50"
                          : "border-gray-100 hover:bg-gray-50"
                      }`}
                    >
                      <p className="font-semibold text-gray-900">
                        {application.student_name}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {application.class_applied_for ||
                          "Class not provided"}
                      </p>

                      <span
                        className={`mt-2 inline-block rounded-full px-2 py-1 text-xs ${statusStyle}`}
                      >
                        {application.admission_status || "Pending"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedApplication && (
              <div className="space-y-6">
                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <div className="flex flex-col justify-between gap-4 md:flex-row">
                    <div>
                      <p className="text-sm text-gray-500">
                        Application #
                        {selectedApplication.application_no ||
                          selectedApplication.id}
                      </p>

                      <h2 className="mt-1 text-2xl font-bold text-gray-900">
                        {selectedApplication.student_name}
                      </h2>

                      <p className="mt-1 text-gray-600">
                        Class:{" "}
                        {selectedApplication.class_applied_for ||
                          "Not provided"}
                      </p>

                      <p className="mt-2 text-sm text-gray-600">
                        Status:{" "}
                        <span className="font-semibold">
                          {selectedApplication.admission_status ||
                            "Pending"}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-start gap-2">
                      <button
                        onClick={runAIReview}
                        disabled={reviewLoading || decisionLoading}
                        className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {reviewLoading
                          ? "AI Reviewing..."
                          : "Run AI Review"}
                      </button>

                      <button
                        onClick={() => decideAdmission("approved")}
                        disabled={decisionLoading || isFinalDecision}
                        className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {decisionLoading ? "Saving..." : "Approve"}
                      </button>

                      <button
                        onClick={() => decideAdmission("rejected")}
                        disabled={decisionLoading || isFinalDecision}
                        className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  </div>

                  {isFinalDecision && (
                    <p className="mt-4 text-sm text-gray-500">
                      This application has a final decision. The buttons are
                      disabled to prevent an accidental duplicate decision.
                    </p>
                  )}
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-900">
                    Student Information
                  </h2>

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <Info label="Father Name" value={selectedApplication.father_name} />
                    <Info label="Mother Name" value={selectedApplication.mother_name} />
                    <Info label="Date of Birth" value={selectedApplication.date_of_birth} />
                    <Info label="Gender" value={selectedApplication.gender} />
                    <Info label="Previous School" value={selectedApplication.previous_school} />
                    <Info label="Previous Class" value={selectedApplication.previous_class} />
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-900">
                    Contact Information
                  </h2>

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <Info label="Father Mobile" value={selectedApplication.father_mobile} />
                    <Info label="Mother Mobile" value={selectedApplication.mother_mobile} />
                    <Info label="Parent Email" value={selectedApplication.parent_email} />
                    <Info label="Present Address" value={selectedApplication.present_address} />
                    <Info label="Permanent Address" value={selectedApplication.permanent_address} />
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-900">
                    Document Information
                  </h2>

                  <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                    {selectedApplication.documents_submitted ||
                      "No document information provided."}
                  </p>
                </div>

                {selectedApplication.ai_review && (
                  <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6">
                    <div className="flex flex-col justify-between gap-3 md:flex-row">
                      <div>
                        <h2 className="text-lg font-bold text-gray-900">
                          AI Admission Review
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                          AI assistance only. Final admission decision remains
                          with the school.
                        </p>
                      </div>

                      <span className="h-fit rounded-full bg-white px-3 py-2 text-sm font-semibold text-blue-700">
                        {selectedApplication.ai_recommendation ||
                          "No recommendation"}
                      </span>
                    </div>

                    <div className="mt-6 whitespace-pre-wrap rounded-xl bg-white p-5 text-sm leading-7 text-gray-700">
                      {selectedApplication.ai_review}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-1 text-sm text-gray-700">
        {value || "Not provided"}
      </p>
    </div>
  );
}