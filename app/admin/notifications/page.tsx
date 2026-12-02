"use client";

import { useEffect, useState } from "react";

type Notification = {
  id: number;
  recipient_type: string | null;
  recipient_id: number | null;
  title: string;
  message: string;
  notification_type: string | null;
  channel: string | null;
  status: string | null;
  sent_at: string | null;
  created_at: string;
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<
    Notification[]
  >([]);

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [notificationType, setNotificationType] =
    useState("General");
  const [channel, setChannel] = useState("In-App");

  const [loading, setLoading] = useState(false);
  const [messageText, setMessageText] = useState("");

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    const response = await fetch("/api/notifications");
    const data = await response.json();

    if (response.ok) {
      setNotifications(data);
    }
  }

  async function createNotification(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setLoading(true);
    setMessageText("");

    const response = await fetch("/api/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        recipient_type: "Admin",
        recipient_id: null,
        title,
        message,
        notification_type: notificationType,
        channel
      })
    });

    const data = await response.json();

    if (!response.ok) {
      setMessageText(
        data.error || "Failed to create notification."
      );
      setLoading(false);
      return;
    }

    setMessageText(
      "Notification created successfully."
    );

    setTitle("");
    setMessage("");

    await loadNotifications();

    setLoading(false);
  }

  async function markAsSent(id: number) {
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        id,
        status: "Sent"
      })
    });

    if (response.ok) {
      await loadNotifications();
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-7xl">

        <h1 className="mb-2 text-3xl font-bold">
          Notifications
        </h1>

        <p className="mb-8 text-gray-600">
          Manage school notifications and automated alerts.
        </p>

        <div className="mb-8 rounded-xl bg-white p-6 shadow">

          <h2 className="mb-5 text-xl font-bold">
            Create Test Notification
          </h2>

          <form
            onSubmit={createNotification}
            className="space-y-5"
          >

            <div>
              <label className="mb-1 block font-medium">
                Title
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) =>
                  setTitle(e.target.value)
                }
                placeholder="Notification title"
                className="w-full rounded-lg border p-3"
                required
              />
            </div>

            <div>
              <label className="mb-1 block font-medium">
                Message
              </label>

              <textarea
                value={message}
                onChange={(e) =>
                  setMessage(e.target.value)
                }
                placeholder="Notification message"
                rows={4}
                className="w-full rounded-lg border p-3"
                required
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">

              <div>
                <label className="mb-1 block font-medium">
                  Notification Type
                </label>

                <select
                  value={notificationType}
                  onChange={(e) =>
                    setNotificationType(e.target.value)
                  }
                  className="w-full rounded-lg border p-3"
                >
                  <option>General</option>
                  <option>Attendance Alert</option>
                  <option>Fee Reminder</option>
                  <option>Admission Update</option>
                  <option>Leave Decision</option>
                  <option>Announcement</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-medium">
                  Channel
                </label>

                <select
                  value={channel}
                  onChange={(e) =>
                    setChannel(e.target.value)
                  }
                  className="w-full rounded-lg border p-3"
                >
                  <option>In-App</option>
                  <option>Email</option>
                  <option>SMS</option>
                  <option>WhatsApp</option>
                </select>
              </div>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading
                ? "Creating..."
                : "Create Notification"}
            </button>

          </form>

          {messageText && (
            <div className="mt-4 rounded-lg bg-gray-100 p-4">
              {messageText}
            </div>
          )}

        </div>

        <div className="rounded-xl bg-white p-6 shadow">

          <h2 className="mb-5 text-xl font-bold">
            Notification History
          </h2>

          {notifications.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No notifications found.
            </p>
          ) : (

            <div className="overflow-x-auto">

              <table className="w-full border-collapse text-left">

                <thead>
                  <tr className="border-b">
                    <th className="p-3">Title</th>
                    <th className="p-3">Message</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Channel</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Created</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>

                <tbody>

                  {notifications.map((notification) => (

                    <tr
                      key={notification.id}
                      className="border-b align-top"
                    >

                      <td className="p-3 font-medium">
                        {notification.title}
                      </td>

                      <td className="max-w-md p-3">
                        {notification.message}
                      </td>

                      <td className="p-3">
                        {notification.notification_type ||
                          "-"}
                      </td>

                      <td className="p-3">
                        {notification.channel || "-"}
                      </td>

                      <td className="p-3 font-medium">
                        {notification.status || "-"}
                      </td>

                      <td className="p-3">
                        {new Date(
                          notification.created_at
                        ).toLocaleString()}
                      </td>

                      <td className="p-3">

                        {notification.status !== "Sent" && (
                          <button
                            onClick={() =>
                              markAsSent(notification.id)
                            }
                            className="rounded-lg bg-green-600 px-3 py-2 text-sm text-white hover:bg-green-700"
                          >
                            Mark Sent
                          </button>
                        )}

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>
    </main>
  );
}