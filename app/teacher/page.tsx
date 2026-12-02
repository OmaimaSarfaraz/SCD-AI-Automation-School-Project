import Link from "next/link";

const modules = [
  {
    title: "Attendance",
    description:
      "Mark and review student attendance for your assigned class.",
    href: "/teacher/attendance",
  },
  {
    title: "AI Teacher Assistant",
    description:
      "Generate syllabus-based lesson plans, activities, questions, and quizzes.",
    href: "/teacher/teacher-assistant",
  },
];

export default function TeacherDashboard() {
  return (
    <section className="px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Teacher Panel
          </p>

          <h1 className="mt-2 text-4xl font-bold text-gray-900">
            Teacher Dashboard
          </h1>

          <p className="mt-3 text-gray-600">
            Manage attendance and prepare classroom material with the AI
            Teacher Assistant.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {modules.map((module) => (
            <Link
              key={module.href}
              href={module.href}
              className="rounded-2xl bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <h2 className="text-2xl font-bold text-gray-900">
                {module.title}
              </h2>

              <p className="mt-3 leading-7 text-gray-600">
                {module.description}
              </p>

              <span className="mt-6 inline-block font-semibold text-blue-700">
                Open Module →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}