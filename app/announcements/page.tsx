"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import Navbar from "@/components/Navbar";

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

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnnouncements();
  }, []);

  async function loadAnnouncements() {
    const response = await fetch("/api/announcements");
    const data = await response.json();

    if (response.ok) {
      const today = new Date().toISOString().split("T")[0];

      const activeAnnouncements = data.filter(
        (announcement: Announcement) => {
          const publishDate = announcement.publish_date <= today;

          const notExpired =
            !announcement.expiry_date ||
            announcement.expiry_date >= today;

          return (
            announcement.is_active &&
            publishDate &&
            notExpired
          );
        }
      );

      setAnnouncements(activeAnnouncements);
    }

    setLoading(false);
  }

  return (
    <>
      <Navbar />

      <main>
        <PageHeader
          title="Announcements"
          description="Stay updated with the latest school notices and announcements."
        />

        <section className="mx-auto max-w-6xl px-6 py-12">
          {loading ? (
            <p className="text-center text-gray-500">
              Loading announcements...
            </p>
          ) : announcements.length === 0 ? (
            <div className="rounded-xl bg-gray-50 p-10 text-center">
              <h2 className="text-xl font-bold text-gray-800">
                No Active Announcements
              </h2>

              <p className="mt-2 text-gray-600">
                There are currently no active school announcements.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {announcements.map((announcement) => (
                <article
                  key={announcement.id}
                  className="rounded-xl border bg-white p-6 shadow-sm"
                >
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                      {announcement.announcement_type}
                    </span>

                    <span className="text-sm text-gray-500">
                      {announcement.publish_date}
                    </span>
                  </div>

                  <h2 className="text-2xl font-bold text-gray-900">
                    {announcement.title}
                  </h2>

                  <p className="mt-3 whitespace-pre-line text-gray-700">
                    {announcement.content}
                  </p>

                  {announcement.expiry_date && (
                    <p className="mt-4 text-sm text-gray-500">
                      Valid until: {announcement.expiry_date}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}