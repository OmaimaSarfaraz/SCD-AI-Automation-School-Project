"use client";

import { useState } from "react";

export default function FAQAssistant() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function askQuestion(e: React.FormEvent) {
    e.preventDefault();

    if (!question.trim()) {
      return;
    }

    setLoading(true);
    setAnswer("");
    setError("");

    try {
      const response = await fetch("/api/faq", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to get an answer.");
        return;
      }

      setAnswer(data.answer);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl bg-blue-50 p-6 shadow">
      <div className="mb-5">
        <h2 className="text-2xl font-bold text-gray-900">
          🤖 AI FAQ Assistant
        </h2>

        <p className="mt-2 text-gray-600">
          Ask a question about admissions, fees, holidays,
          school rules, or other available school information.
        </p>
      </div>

      <form onSubmit={askQuestion} className="space-y-4">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Example: What documents are required for admission?"
          rows={4}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
        />

        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="rounded-lg bg-blue-700 px-6 py-3 font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Thinking..." : "Ask Assistant"}
        </button>
      </form>

      {error && (
        <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {answer && (
        <div className="mt-6 rounded-lg border border-blue-200 bg-white p-5">
          <h3 className="mb-3 font-bold text-gray-900">
            Assistant Answer
          </h3>

          <p className="whitespace-pre-line leading-7 text-gray-700">
            {answer}
          </p>
        </div>
      )}
    </section>
  );
}