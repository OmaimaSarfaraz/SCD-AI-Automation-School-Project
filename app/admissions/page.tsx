import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";

export default function AdmissionsPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />

      <PageHeader
        title="Admissions"
        description="Learn about the admission requirements, application process, required documents, and important admission information."
      />

      <section className="px-6 py-16">
        <div className="mx-auto max-w-7xl">

          <div className="grid gap-8 md:grid-cols-2">

            <div className="rounded-2xl bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-900">
                Admission Process
              </h2>

              <div className="mt-6 space-y-5">

                <div>
                  <h3 className="font-semibold text-blue-700">
                    1. Submit Application
                  </h3>

                  <p className="mt-2 text-gray-600">
                    Parents or guardians can submit the admission application
                    with the required student and parent information.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-blue-700">
                    2. Document Verification
                  </h3>

                  <p className="mt-2 text-gray-600">
                    Required documents are checked as part of the admission
                    process.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-blue-700">
                    3. Admission Test
                  </h3>

                  <p className="mt-2 text-gray-600">
                    The school admission form includes an entrance test and
                    test score information.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-blue-700">
                    4. Admission Decision
                  </h3>

                  <p className="mt-2 text-gray-600">
                    Admission is handled by the admission committee according
                    to the school's admission requirements and merit standard.
                  </p>
                </div>

              </div>
            </div>

            <div className="rounded-2xl bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-900">
                Required Documents
              </h2>

              <ul className="mt-6 space-y-3 text-gray-600">

                <li>• Father/Guardian CNIC</li>
                <li>• Computerized Birth Certificate</li>
                <li>• B-Form / CRC</li>
                <li>• Passport-size photographs</li>
                <li>• Previous school information</li>
                <li>• Previous academic information</li>

              </ul>

              <p className="mt-6 text-sm leading-6 text-gray-500">
                The admission form also collects information about the
                student's health, previous school, parent/guardian,
                emergency contact, and other relevant details.
              </p>
            </div>

          </div>

          <div className="mt-8 rounded-2xl bg-white p-8 shadow-sm">

            <h2 className="text-2xl font-bold text-gray-900">
              Admission Information
            </h2>

            <div className="mt-6 grid gap-6 md:grid-cols-3">

              <div>
                <p className="text-sm text-gray-500">
                  Academic Session
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  2026–27
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Campus
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  Main Campus
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Admission Authority
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  Admission Committee
                </p>
              </div>

            </div>

          </div>

          <div className="mt-10 text-center">

            <h2 className="text-2xl font-bold text-gray-900">
              Ready to Apply?
            </h2>

            <p className="mt-3 text-gray-600">
              Submit an online admission application.
            </p>

            <Link
              href="/apply"
              className="mt-6 inline-block rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800"
            >
              Apply Online
            </Link>

          </div>

        </div>
      </section>

      <Footer />
    </main>
  );
}