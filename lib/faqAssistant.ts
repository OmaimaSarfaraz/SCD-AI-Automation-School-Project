import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

type FAQ = {
  id: number;
  question: string;
  answer: string;
  category: string | null;
  source: string | null;
  is_active: boolean | null;
};

export async function generateFAQAnswer(
  question: string,
  faqs: FAQ[]
) {
  const faqContext = faqs
    .filter((faq) => faq.is_active !== false)
    .map(
      (faq) =>
        `Question: ${faq.question}\nAnswer: ${faq.answer}\nCategory: ${
          faq.category || "General"
        }\nSource: ${faq.source || "School information"}`
    )
    .join("\n\n");

  const response = await openai.responses.create({
    model: "gpt-5-mini",
    input: [
      {
        role: "system",
        content:
          "You are an AI FAQ assistant for Kids Zone Grammar School. Answer questions only using the school information provided below. Do not invent school policies, timings, fees, dates, requirements, or other facts. If the provided information does not answer the question, clearly say that the information is not available and advise the user to contact the school. Keep answers clear and helpful for parents and students."
      },
      {
        role: "user",
        content: `School FAQ information:

${faqContext}

Parent/Student question:
${question}

Answer using only the provided school information.`
      }
    ]
  });

  return response.output_text;
}