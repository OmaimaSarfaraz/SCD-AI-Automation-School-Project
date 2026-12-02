import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">

      <Navbar />

      {/* Hero Section */}
      <section className="bg-blue-700 px-6 py-20 text-white">
        <div className="mx-auto max-w-7xl">

          <div className="max-w-3xl">

            <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-blue-200">
              Admissions 2026–27
            </p>

            <h1 className="text-4xl font-bold leading-tight md:text-6xl">
              Welcome to Kids Zone Grammar School
            </h1>

            <p className="mt-6 text-lg leading-8 text-blue-100">
              Explore our admissions, academics, syllabus, fee information,
              holidays, announcements, and school services.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <Link
                href="/apply"
                className="rounded-lg bg-white px-6 py-3 font-semibold text-blue-700 hover:bg-blue-50"
              >
                Apply Online
              </Link>

              <Link
                href="/academics"
                className="rounded-lg border border-white px-6 py-3 font-semibold text-white hover:bg-blue-600"
              >
                Explore Academics
              </Link>

            </div>

          </div>

        </div>
      </section>

      {/* Quick Information */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10 text-center">

            <h2 className="text-3xl font-bold text-gray-900">
              School Information
            </h2>

            <p className="mt-3 text-gray-600">
              Find important information about our school in one place.
            </p>

          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

            <Link
              href="/admissions"
              className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <h3 className="text-xl font-semibold text-blue-700">
                Admissions
              </h3>

              <p className="mt-3 text-gray-600">
                Learn about the admission process, requirements, and
                application procedure.
              </p>
            </Link>

            <Link
              href="/academics"
              className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <h3 className="text-xl font-semibold text-blue-700">
                Academics
              </h3>

              <p className="mt-3 text-gray-600">
                Explore classes, subjects, and syllabus information.
              </p>
            </Link>

            <Link
              href="/fees"
              className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <h3 className="text-xl font-semibold text-blue-700">
                Fee Information
              </h3>

              <p className="mt-3 text-gray-600">
                View the available admission and fee structure information.
              </p>
            </Link>

            <Link
              href="/holidays"
              className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <h3 className="text-xl font-semibold text-blue-700">
                Holidays
              </h3>

              <p className="mt-3 text-gray-600">
                View the school holiday calendar for 2026.
              </p>
            </Link>

          </div>

        </div>
      </section>

      {/* AI Section */}
      <section className="px-6 pb-16">
        <div className="mx-auto max-w-7xl">

          <div className="rounded-2xl bg-white p-8 shadow-sm md:p-12">

            <div className="max-w-3xl">

              <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
                AI School Assistant
              </p>

              <h2 className="mt-3 text-3xl font-bold text-gray-900">
                Have a question about the school?
              </h2>

              <p className="mt-4 leading-7 text-gray-600">
                Our AI FAQ Assistant will help parents and students find
                information about admissions, fees, school rules, attendance,
                holidays, and other school-related questions.
              </p>

              <Link
                href="/faq"
                className="mt-6 inline-block rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800"
              >
                Ask the AI Assistant
              </Link>

            </div>

          </div>

        </div>
      </section>

      {/* Contact Section */}
      <section className="bg-white px-6 py-12">
        <div className="mx-auto max-w-7xl">

          <h2 className="text-2xl font-bold text-gray-900">
            Contact & Location
          </h2>

          <p className="mt-3 text-gray-600">
            PLOT # B-81 & B-100, Sector 51B, Korangi No. 6, Karachi
          </p>

          <p className="mt-2 text-gray-600">
            Phone: 03162719214
          </p>

          <p className="mt-2 text-gray-600">
            Email: kzgs81@gmail.com
          </p>

        </div>
      </section>

      <Footer />

    </main>
  );
}