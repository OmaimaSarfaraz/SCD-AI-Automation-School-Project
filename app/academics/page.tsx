import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";

const subjects = [
  {
    name: "Science",
    topics: [
      "Living Things and Nonliving Things",
      "Your Sense Organs",
      "Food and Your Body",
      "Matter",
      "Mixture and Solution",
      "Simple Machines",
    ],
  },
  {
    name: "Social Studies",
    topics: [
      "My Family",
      "Good Habits",
      "Don't Waste Water",
      "Weather & Seasons",
      "Continents & Ocean",
      "Pollution",
    ],
  },
  {
    name: "English",
    topics: [
      "Spirit of Ramadan",
      "Shandur Polo Festival",
      "Anansi and Five",
      "Variety Entertainment",
      "Ambassador's Disguise",
    ],
  },
  {
    name: "English Grammar",
    topics: [
      "Parts of Speech Revision",
      "Adverb and All Types",
      "Forms of Verbs",
      "Simple Tense",
      "Words / Opposite",
      "Masculine / Feminine",
      "Singular / Plural",
      "Essay",
      "Application",
    ],
  },
  {
    name: "Computer",
    topics: [
      "What is a Computer",
      "Introduction to Software",
      "File Management",
      "Working with Media",
    ],
  },
  {
    name: "Mathematics",
    topics: [
      "Whole Numbers & Operations",
      "Factors and Multiples",
      "Fractions",
      "Perimeter and Area",
    ],
  },
];

export default function AcademicsPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />

      <PageHeader
        title="Academics"
        description="Explore the Class 4 subjects and syllabus information available for the 2026 academic year."
      />

      <section className="px-6 py-16">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10 rounded-2xl bg-white p-8 shadow-sm">

            <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
              Academic Year 2026
            </p>

            <h2 className="mt-2 text-2xl font-bold text-gray-900">
              Class 4 Syllabus
            </h2>

            <p className="mt-3 leading-7 text-gray-600">
              The following subjects and topics are taken from the school's
              provided Class 4 syllabus document.
            </p>

          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {subjects.map((subject) => (
              <div
                key={subject.name}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >

                <h2 className="text-xl font-bold text-blue-700">
                  {subject.name}
                </h2>

                <ul className="mt-5 space-y-3">

                  {subject.topics.map((topic) => (
                    <li
                      key={topic}
                      className="border-b border-gray-100 pb-2 text-sm text-gray-600 last:border-0"
                    >
                      • {topic}
                    </li>
                  ))}

                </ul>

              </div>
            ))}

          </div>

          <div className="mt-10 rounded-2xl bg-blue-50 p-8">

            <h2 className="text-xl font-bold text-gray-900">
              Additional Syllabus Work
            </h2>

            <p className="mt-3 leading-7 text-gray-700">
              The provided syllabus also includes related book exercises,
              copy work, activities, projects, poems, essays, and applications
              depending on the subject.
            </p>

          </div>

        </div>
      </section>

      <Footer />
    </main>
  );
}