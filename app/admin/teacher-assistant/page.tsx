"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type ClassItem = {
  id: number;
  class_name: string;
  section: string | null;
  academic_year: string;
};

type Subject = {
  id: number;
  subject_name: string;
};

type Topic = {
  id: number;
  class_id: number;
  subject_id: number;
  unit_number: string | null;
  topic_name: string;
  semester: string | null;
  academic_year: string;
};

export default function TeacherAssistantPage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);

  const [classId, setClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [topicId, setTopicId] = useState("");

  const [duration, setDuration] = useState("40");
  const [teacherPrompt, setTeacherPrompt] =
    useState("");

  const [lessonPlan, setLessonPlan] =
    useState("");

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] =
    useState(true);

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] =
    useState("");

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

    await loadInitialData();
  }

  async function loadInitialData() {
    setLoadingData(true);

    const [
      classesResponse,
      subjectsResponse
    ] = await Promise.all([
      supabaseBrowser
        .from("classes")
        .select(
          "id, class_name, section, academic_year"
        )
        .order("class_name"),

      supabaseBrowser
        .from("subjects")
        .select("id, subject_name")
        .order("subject_name")
    ]);

    if (classesResponse.error) {
      setErrorMessage(
        classesResponse.error.message
      );
    }

    if (subjectsResponse.error) {
      setErrorMessage(
        subjectsResponse.error.message
      );
    }

    setClasses(
      classesResponse.data || []
    );

    setSubjects(
      subjectsResponse.data || []
    );

    setLoadingData(false);
  }

  async function loadTopics(
    selectedClassId: string,
    selectedSubjectId: string
  ) {
    setTopics([]);
    setTopicId("");

    if (
      !selectedClassId ||
      !selectedSubjectId
    ) {
      return;
    }

    const { data, error } = await supabaseBrowser
      .from("syllabus_topics")
      .select(
        `
        id,
        class_id,
        subject_id,
        unit_number,
        topic_name,
        semester,
        academic_year
        `
      )
      .eq("class_id", Number(selectedClassId))
      .eq("subject_id", Number(selectedSubjectId))
      .order("id");

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setTopics(data || []);
  }

  function handleClassChange(
    value: string
  ) {
    setClassId(value);
    setTopicId("");

    if (value && subjectId) {
      loadTopics(value, subjectId);
    } else {
      setTopics([]);
    }
  }

  function handleSubjectChange(
    value: string
  ) {
    setSubjectId(value);
    setTopicId("");

    if (classId && value) {
      loadTopics(classId, value);
    } else {
      setTopics([]);
    }
  }

  async function generateLessonPlan() {
    setMessage("");
    setErrorMessage("");
    setLessonPlan("");

    if (
      !classId ||
      !subjectId ||
      !topicId
    ) {
      setErrorMessage(
        "Please select class, subject and topic."
      );
      return;
    }

    if (
      !duration ||
      Number(duration) <= 0
    ) {
      setErrorMessage(
        "Please enter a valid class duration."
      );
      return;
    }

    setLoading(true);

    try {
      const {
        data: { session }
      } = await supabaseBrowser.auth.getSession();

      if (!session) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch(
        "/api/teacher-assistant",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`
          },
          body: JSON.stringify({
            classId: Number(classId),
            subjectId: Number(subjectId),
            topicId: Number(topicId),
            durationMinutes: Number(duration),
            teacherPrompt
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(
          data.error ||
            "Could not generate lesson plan."
        );
        return;
      }

      setLessonPlan(data.lessonPlan);

      setMessage(
        "Lesson plan generated and saved successfully."
      );
    } catch (error) {
      console.error(error);

      setErrorMessage(
        "Something went wrong while generating the lesson plan."
      );
    } finally {
      setLoading(false);
    }
  }

  function getSelectedClass() {
    return classes.find(
      (item) =>
        item.id === Number(classId)
    );
  }

  function getSelectedSubject() {
    return subjects.find(
      (item) =>
        item.id === Number(subjectId)
    );
  }

  function getSelectedTopic() {
    return topics.find(
      (item) =>
        item.id === Number(topicId)
    );
  }

  if (loadingData) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-gray-600">
            Loading teacher assistant...
          </p>
        </div>
      </main>
    );
  }

  const selectedClass =
    getSelectedClass();

  const selectedSubject =
    getSelectedSubject();

  const selectedTopic =
    getSelectedTopic();

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            AI Teacher Assistant
          </h1>

          <p className="mt-2 text-gray-600">
            Generate syllabus-based lesson plans
            with AI and save them for teacher review.
          </p>
        </div>

        {message && (
          <div className="mb-6 rounded-lg bg-green-50 p-4 text-green-700">
            {message}
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-2">

          <div className="rounded-xl bg-white p-6 shadow">

            <h2 className="mb-6 text-xl font-bold text-gray-900">
              Lesson Plan Details
            </h2>

            <div className="space-y-5">

              <div>
                <label className="mb-2 block font-medium text-gray-800">
                  Class
                </label>

                <select
                  value={classId}
                  onChange={(e) =>
                    handleClassChange(
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                >
                  <option value="">
                    Select Class
                  </option>

                  {classes.map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                    >
                      {item.class_name}
                      {item.section
                        ? ` - Section ${item.section}`
                        : ""}
                      {" "}
                      ({item.academic_year})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block font-medium text-gray-800">
                  Subject
                </label>

                <select
                  value={subjectId}
                  onChange={(e) =>
                    handleSubjectChange(
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                >
                  <option value="">
                    Select Subject
                  </option>

                  {subjects.map((subject) => (
                    <option
                      key={subject.id}
                      value={subject.id}
                    >
                      {subject.subject_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block font-medium text-gray-800">
                  Syllabus Topic
                </label>

                <select
                  value={topicId}
                  onChange={(e) =>
                    setTopicId(
                      e.target.value
                    )
                  }
                  disabled={
                    !classId ||
                    !subjectId
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 disabled:bg-gray-100"
                >
                  <option value="">
                    {!classId ||
                    !subjectId
                      ? "Select class and subject first"
                      : topics.length === 0
                      ? "No topics found"
                      : "Select Topic"}
                  </option>

                  {topics.map((topic) => (
                    <option
                      key={topic.id}
                      value={topic.id}
                    >
                      {topic.unit_number
                        ? `${topic.unit_number} - `
                        : ""}
                      {topic.topic_name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedTopic && (
                <div className="rounded-lg bg-blue-50 p-4">

                  <p className="text-sm text-blue-700">
                    <strong>Selected Topic:</strong>{" "}
                    {selectedTopic.topic_name}
                  </p>

                  {selectedTopic.unit_number && (
                    <p className="mt-1 text-sm text-blue-700">
                      <strong>Unit:</strong>{" "}
                      {selectedTopic.unit_number}
                    </p>
                  )}

                  {selectedTopic.academic_year && (
                    <p className="mt-1 text-sm text-blue-700">
                      <strong>Academic Year:</strong>{" "}
                      {selectedTopic.academic_year}
                    </p>
                  )}

                </div>
              )}

              <div>
                <label className="mb-2 block font-medium text-gray-800">
                  Class Duration (Minutes)
                </label>

                <input
                  type="number"
                  min="1"
                  value={duration}
                  onChange={(e) =>
                    setDuration(
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />

                <p className="mt-1 text-sm text-gray-500">
                  40 minutes is the current prototype
                  default.
                </p>
              </div>

              <div>
                <label className="mb-2 block font-medium text-gray-800">
                  Teacher Request
                </label>

                <textarea
                  value={teacherPrompt}
                  onChange={(e) =>
                    setTeacherPrompt(
                      e.target.value
                    )
                  }
                  rows={5}
                  placeholder="Example: Prepare a revision lesson with a classroom activity and a short quiz."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />

                <p className="mt-1 text-sm text-gray-500">
                  Optional. Tell the AI what kind of
                  lesson you want.
                </p>
              </div>

              <button
                onClick={generateLessonPlan}
                disabled={loading}
                className="w-full rounded-lg bg-purple-600 px-6 py-3 font-medium text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {loading
                  ? "Generating Lesson Plan..."
                  : "Generate Lesson Plan"}
              </button>

            </div>

          </div>

          <div className="rounded-xl bg-white p-6 shadow">

            <h2 className="mb-6 text-xl font-bold text-gray-900">
              Generated Lesson Plan
            </h2>

            {!lessonPlan ? (
              <div className="rounded-lg bg-gray-50 p-8 text-center">

                <p className="text-gray-500">
                  Your generated lesson plan will
                  appear here.
                </p>

                <p className="mt-2 text-sm text-gray-400">
                  Select a class, subject and syllabus
                  topic, then generate the lesson plan.
                </p>

              </div>
            ) : (
              <div>

                <div className="mb-5 rounded-lg bg-purple-50 p-4">

                  <p className="text-sm text-purple-700">
                    <strong>Class:</strong>{" "}
                    {selectedClass?.class_name ||
                      "Selected class"}
                  </p>

                  <p className="mt-1 text-sm text-purple-700">
                    <strong>Subject:</strong>{" "}
                    {selectedSubject?.subject_name ||
                      "Selected subject"}
                  </p>

                  <p className="mt-1 text-sm text-purple-700">
                    <strong>Topic:</strong>{" "}
                    {selectedTopic?.topic_name ||
                      "Selected topic"}
                  </p>

                  <p className="mt-1 text-sm text-purple-700">
                    <strong>Duration:</strong>{" "}
                    {duration} minutes
                  </p>

                </div>

                <div className="max-h-[700px] overflow-y-auto rounded-lg border bg-gray-50 p-5">

                  <div className="whitespace-pre-wrap text-gray-800">
                    {lessonPlan}
                  </div>

                </div>

                <div className="mt-5 rounded-lg bg-yellow-50 p-4 text-sm text-yellow-800">
                  <strong>Teacher Review:</strong>{" "}
                  This lesson plan is AI-generated.
                  The teacher should review and edit it
                  before using it in class.
                </div>

              </div>
            )}

          </div>

        </div>

      </div>
    </main>
  );
}