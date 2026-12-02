import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

type TeacherAssistantInput = {
  className: string;
  section: string | null;
  academicYear: string;
  subjectName: string;
  unitNumber: string | null;
  topicName: string;
  durationMinutes: number;
  teacherPrompt: string;
};

export async function generateTeacherLessonPlan(
  input: TeacherAssistantInput
) {
  const response = await openai.responses.create({
    model: "gpt-5-mini",
    input: [
      {
        role: "system",
        content: `
You are an AI Teacher Assistant for a school.

Your job is to help a teacher prepare a lesson plan based on the school's actual syllabus information provided in the request.

Important rules:

1. Use only the provided class, subject, unit and topic information as the syllabus context.
2. Do not invent a different syllabus.
3. Do not replace the teacher's selected topic with another topic.
4. Do not claim that generated content is officially approved by the school.
5. The teacher must review and edit the generated lesson plan before using it.
6. Keep the lesson realistic for the specified class and duration.
7. Make the lesson practical and suitable for a school classroom.
8. If the teacher asks for something unrelated to the selected syllabus topic, keep the response focused on the selected topic.
9. Do not make decisions on behalf of school management.
10. Do not invent school-specific facts that were not provided.

Generate the lesson plan using these sections:

LESSON TITLE

CLASS AND SUBJECT

SELECTED TOPIC

DURATION

LEARNING OBJECTIVES

LESSON INTRODUCTION

TEACHING PLAN

CLASS ACTIVITY

QUESTIONS / QUIZ

HOMEWORK

TEACHER NOTES

The lesson plan should be clear, structured and easy for a teacher to use.
        `
      },
      {
        role: "user",
        content: `
School syllabus context:

Class: ${input.className}
Section: ${input.section || "Not specified"}
Academic Year: ${input.academicYear}

Subject: ${input.subjectName}

Unit: ${input.unitNumber || "Not specified"}

Topic: ${input.topicName}

Class Duration: ${input.durationMinutes} minutes

Teacher Request:
${input.teacherPrompt || "Prepare a suitable lesson plan for this topic."}

Prepare a lesson plan based on the information above.
        `
      }
    ]
  });

  return response.output_text;
}