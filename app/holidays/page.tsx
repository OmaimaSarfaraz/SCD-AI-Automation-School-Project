import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";

const holidays = [
  {
    date: "5 February 2026",
    name: "Kashmir Day",
  },
  {
    date: "21–23 March 2026",
    name: "Eid-ul-Fitr",
  },
  {
    date: "23 March 2026",
    name: "Pakistan Day",
  },
  {
    date: "1 May 2026",
    name: "Labour Day",
  },
  {
    date: "23 May – 19 July 2026",
    name: "Summer Vacations",
  },
  {
    date: "27–29 May 2026",
    name: "Eid-ul-Azha",
  },
  {
    date: "28 May 2026",
    name: "Youm-e-Takbeer",
  },
  {
    date: "24–25 June 2026",
    name: "Ashura",
  },
  {
    date: "14 August 2026",
    name: "Independence Day",
  },
  {
    date: "25 August 2026",
    name: "Eid Milad-un-Nabi",
  },
  {
    date: "9 November 2026",
    name: "Allama Iqbal Day",
  },
  {
    date: "21–31 December 2026",
    name: "Winter Vacations",
  },
  {
    date: "25 December 2026",
    name: "Quaid-e-Azam Day / Christmas",
  },
  {
    date: "26 December 2026",
    name: "Day After Christmas",
  },
];

export default function HolidaysPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />

      <PageHeader
        title="Holidays"
        description="View the school holiday calendar provided for the 2026 academic year."
      />

      <section className="px-6 py-16">
        <div className="mx-auto max-w-4xl">

          <div className="overflow-hidden rounded-2xl bg-white shadow-sm">

            {holidays.map((holiday, index) => (
              <div
                key={holiday.name}
                className={`flex flex-col gap-2 px-6 py-5 md:flex-row md:items-center md:justify-between ${
                  index !== holidays.length - 1
                    ? "border-b border-gray-100"
                    : ""
                }`}
              >

                <div>
                  <h2 className="font-semibold text-gray-900">
                    {holiday.name}
                  </h2>
                </div>

                <p className="text-sm font-medium text-blue-700">
                  {holiday.date}
                </p>

              </div>
            ))}

          </div>

        </div>
      </section>

      <Footer />
    </main>
  );
}