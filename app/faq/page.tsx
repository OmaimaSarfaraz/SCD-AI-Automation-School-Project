"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import Navbar from "@/components/Navbar";
import FAQAssistant from "@/components/FAQAssistant";

type FAQ = {
  id: number;
  question: string;
  answer: string;
  category: string | null;
  source: string | null;
  is_active: boolean | null;
};

export default function FAQPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFAQs();
  }, []);

  async function loadFAQs() {
    try {
      const response = await fetch("/api/faq");
      const data = await response.json();

      if (response.ok) {
        setFaqs(data);
      }
    } catch (error) {
      console.error("Error loading FAQs:", error);
    }

    setLoading(false);
  }

  return (
    <>
      <Navbar />

      <main>
        <PageHeader
          title="Frequently Asked Questions"
          description="Find answers to common questions about the school."
        />

        <section className="mx-auto max-w-5xl px-6 py-12">
          <FAQAssistant />

          <div className="mt-12">
            <h2 className="mb-6 text-2xl font-bold text-gray-900">
              Common Questions
            </h2>

            {loading ? (
              <p className="text-gray-500">
                Loading FAQs...
              </p>
            ) : faqs.length === 0 ? (
              <div className="rounded-xl bg-gray-50 p-8 text-center">
                <p className="text-gray-500">
                  No FAQs are currently available.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {faqs.map((faq) => (
                  <div
                    key={faq.id}
                    className="rounded-xl border bg-white p-6 shadow-sm"
                  >
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-gray-900">
                        {faq.question}
                      </h3>

                      {faq.category && (
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                          {faq.category}
                        </span>
                      )}
                    </div>

                    <p className="whitespace-pre-line text-gray-700">
                      {faq.answer}
                    </p>

                    {faq.source && (
                      <p className="mt-3 text-sm text-gray-500">
                        Source: {faq.source}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}