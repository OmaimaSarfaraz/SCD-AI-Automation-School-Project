"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type Announcement = {
  id: number;
  title: string;
  content: string;
  announcement_type: string;
  publish_date: string;
  expiry_date: string | null;
  is_active: boolean;
  created_at: string;
};

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [announcementType, setAnnouncementType] =
    useState("General");
  const [publishDate, setPublishDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [expiryDate, setExpiryDate] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    const {
      data: { user }
    } = await supabaseBrowser.auth.getUser();

    if (!user) {
      window.location.href = "/login";
      return;
    }

    await loadAnnouncements();
  }

  async function loadAnnouncements() {
    setLoading(true);
    setErrorMessage("");

    const response = await fetch("/api/announcements");

    const data = await response.json();

    if (response.ok) {
      setAnnouncements(data);
    } else {
      setErrorMessage(
        data.error || "Could not load announcements."
      );
    }

    setLoading(false);
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setContent("");
    setAnnouncementType("General");
    setPublishDate(
      new Date().toISOString().split("T")[0]
    );
    setExpiryDate("");
    setIsActive(true);
  }

  function editAnnouncement(
    announcement: Announcement
  ) {
    setEditingId(announcement.id);
    setTitle(announcement.title);
    setContent(announcement.content);
    setAnnouncementType(
      announcement.announcement_type
    );
    setPublishDate(announcement.publish_date);
    setExpiryDate(announcement.expiry_date || "");
    setIsActive(announcement.is_active);

    setMessage("");
    setErrorMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  async function saveAnnouncement() {
    setMessage("");
    setErrorMessage("");

    if (!title.trim() || !content.trim()) {
      setErrorMessage(
        "Title and content are required."
      );
      return;
    }

    const {
      data: { session }
    } = await supabaseBrowser.auth.getSession();

    if (!session) {
      window.location.href = "/login";
      return;
    }

    const body = {
      id: editingId,
      title: title.trim(),
      content: content.trim(),
      announcement_type: announcementType,
      publish_date:
        publishDate ||
        new Date().toISOString().split("T")[0],
      expiry_date: expiryDate || null,
      is_active: isActive
    };

    const response = await fetch(
      "/api/announcements",
      {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`
        },
        body: JSON.stringify(body)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setErrorMessage(
        data.error ||
          "Something went wrong while saving the announcement."
      );
      return;
    }

    setMessage(
      editingId
        ? "Announcement updated successfully."
        : "Announcement created successfully."
    );

    resetForm();

    await loadAnnouncements();
  }

  async function deleteAnnouncement(id: number) {
    setMessage("");
    setErrorMessage("");

    const confirmed = window.confirm(
      "Are you sure you want to delete this announcement?"
    );

    if (!confirmed) {
      return;
    }

    const {
      data: { session }
    } = await supabaseBrowser.auth.getSession();

    if (!session) {
      window.location.href = "/login";
      return;
    }

    const response = await fetch(
      `/api/announcements?id=${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setErrorMessage(
        data.error ||
          "Could not delete the announcement."
      );
      return;
    }

    setMessage(
      "Announcement deleted successfully."
    );

    await loadAnnouncements();
  }

  async function toggleActive(
    announcement: Announcement
  ) {
    setMessage("");
    setErrorMessage("");

    const {
      data: { session }
    } = await supabaseBrowser.auth.getSession();

    if (!session) {
      window.location.href = "/login";
      return;
    }

    const response = await fetch(
      "/api/announcements",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          id: announcement.id,
          title: announcement.title,
          content: announcement.content,
          announcement_type:
            announcement.announcement_type,
          publish_date:
            announcement.publish_date,
          expiry_date:
            announcement.expiry_date,
          is_active: !announcement.is_active
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setErrorMessage(
        data.error ||
          "Could not update announcement status."
      );
      return;
    }

    setMessage(
      announcement.is_active
        ? "Announcement deactivated."
        : "Announcement activated."
    );

    await loadAnnouncements();
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-gray-600">
            Loading announcements...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Manage Announcements
          </h1>

          <p className="mt-2 text-gray-600">
            Create, update and manage school
            announcements.
          </p>
        </div>

        <div className="mb-8 rounded-xl bg-white p-6 shadow">

          <h2 className="mb-6 text-xl font-bold text-gray-900">
            {editingId
              ? "Edit Announcement"
              : "Create New Announcement"}
          </h2>

          {message && (
            <div className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
              {message}
            </div>
          )}

          {errorMessage && (
            <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
              {errorMessage}
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">

            <div>
              <label className="mb-2 block font-medium text-gray-800">
                Title
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) =>
                  setTitle(e.target.value)
                }
                placeholder="Enter announcement title"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-800">
                Announcement Type
              </label>

              <select
                value={announcementType}
                onChange={(e) =>
                  setAnnouncementType(
                    e.target.value
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
              >
                <option value="General">
                  General
                </option>

                <option value="Holiday">
                  Holiday
                </option>

                <option value="Event">
                  Event
                </option>

                <option value="Exam">
                  Exam
                </option>

                <option value="Notice">
                  Notice
                </option>

                <option value="Admission">
                  Admission
                </option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block font-medium text-gray-800">
                Content
              </label>

              <textarea
                value={content}
                onChange={(e) =>
                  setContent(e.target.value)
                }
                placeholder="Write announcement details..."
                rows={5}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-800">
                Publish Date
              </label>

              <input
                type="date"
                value={publishDate}
                onChange={(e) =>
                  setPublishDate(e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-800">
                Expiry Date
              </label>

              <input
                type="date"
                value={expiryDate}
                onChange={(e) =>
                  setExpiryDate(e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
              />

              <p className="mt-1 text-sm text-gray-500">
                Optional
              </p>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) =>
                  setIsActive(e.target.checked)
                }
                className="h-5 w-5"
              />

              <label className="font-medium text-gray-800">
                Active Announcement
              </label>
            </div>

          </div>

          <div className="mt-6 flex flex-wrap gap-3">

            <button
              onClick={saveAnnouncement}
              className="rounded-lg bg-blue-700 px-6 py-3 font-medium text-white hover:bg-blue-800"
            >
              {editingId
                ? "Update Announcement"
                : "Create Announcement"}
            </button>

            {editingId && (
              <button
                onClick={resetForm}
                className="rounded-lg bg-gray-200 px-6 py-3 font-medium text-gray-800 hover:bg-gray-300"
              >
                Cancel Edit
              </button>
            )}

          </div>

        </div>

        <div className="rounded-xl bg-white p-6 shadow">

          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              All Announcements
            </h2>

            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
              {announcements.length}{" "}
              {announcements.length === 1
                ? "Announcement"
                : "Announcements"}
            </span>
          </div>

          {announcements.length === 0 ? (
            <div className="rounded-lg bg-gray-50 p-8 text-center">
              <p className="text-gray-500">
                No announcements found.
              </p>
            </div>
          ) : (
            <div className="space-y-4">

              {announcements.map(
                (announcement) => (
                  <div
                    key={announcement.id}
                    className="rounded-lg border border-gray-200 p-5"
                  >

                    <div className="flex flex-col justify-between gap-5 md:flex-row">

                      <div className="flex-1">

                        <div className="mb-2 flex flex-wrap items-center gap-2">

                          <h3 className="text-lg font-bold text-gray-900">
                            {announcement.title}
                          </h3>

                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                            {
                              announcement.announcement_type
                            }
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              announcement.is_active
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {announcement.is_active
                              ? "Active"
                              : "Inactive"}
                          </span>

                        </div>

                        <p className="mb-3 whitespace-pre-line text-gray-700">
                          {announcement.content}
                        </p>

                        <div className="space-y-1 text-sm text-gray-500">

                          <p>
                            <span className="font-medium">
                              Publish Date:
                            </span>{" "}
                            {
                              announcement.publish_date
                            }
                          </p>

                          <p>
                            <span className="font-medium">
                              Expiry Date:
                            </span>{" "}
                            {announcement.expiry_date ||
                              "No expiry"}
                          </p>

                        </div>

                      </div>

                      <div className="flex flex-wrap items-start gap-2">

                        <button
                          onClick={() =>
                            editAnnouncement(
                              announcement
                            )
                          }
                          className="rounded-lg bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-200"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            toggleActive(
                              announcement
                            )
                          }
                          className="rounded-lg bg-yellow-100 px-4 py-2 text-sm font-medium text-yellow-700 hover:bg-yellow-200"
                        >
                          {announcement.is_active
                            ? "Deactivate"
                            : "Activate"}
                        </button>

                        <button
                          onClick={() =>
                            deleteAnnouncement(
                              announcement.id
                            )
                          }
                          className="rounded-lg bg-red-100 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-200"
                        >
                          Delete
                        </button>

                      </div>

                    </div>

                  </div>
                )
              )}

            </div>
          )}

        </div>

      </div>
    </main>
  );
}