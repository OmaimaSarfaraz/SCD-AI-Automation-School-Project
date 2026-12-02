
"use client";

import { useState } from "react";

export default function HolidayCreateForm() {
  const [holidayName, setHolidayName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSaving(true);

    try {
      const response = await fetch("/api/holidays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          holiday_name: holidayName,
          description,
          start_date: startDate,
          end_date: endDate,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Holiday could not be saved.");
        return;
      }

      setMessage(result.message);
      setHolidayName("");
      setDescription("");
      setStartDate("");
      setEndDate("");

      window.location.reload();
    } catch {
      setMessage("Request failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border p-4">
      <h2 className="text-lg font-semibold">Create Holiday</h2>

      <div>
        <label htmlFor="holiday-name">Holiday name</label>
        <input
          id="holiday-name"
          className="w-full rounded border p-2"
          value={holidayName}
          onChange={(event) => setHolidayName(event.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="holiday-description">Description</label>
        <textarea
          id="holiday-description"
          className="w-full rounded border p-2"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={3}
        />
      </div>

      <div>
        <label htmlFor="holiday-start">Start date</label>
        <input
          id="holiday-start"
          type="date"
          className="w-full rounded border p-2"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="holiday-end">End date</label>
        <input
          id="holiday-end"
          type="date"
          className="w-full rounded border p-2"
          value={endDate}
          min={startDate || undefined}
          onChange={(event) => setEndDate(event.target.value)}
          required
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {saving ? "Saving..." : "Create Holiday"}
      </button>

      {message && <p role="status">{message}</p>}
    </form>
  );
}
