import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";

const feeData = [
  {
    className: "P.G",
    admission: 15000,
    annual: 4000,
    monthly: 4000,
    stationery: 4000,
    lab: 3500,
    total: 30500,
  },
  {
    className: "K.G.1",
    admission: 15000,
    annual: 4000,
    monthly: 4000,
    stationery: 4000,
    lab: 4000,
    total: 31000,
  },
  {
    className: "K.G.2",
    admission: 15000,
    annual: 4000,
    monthly: 4000,
    stationery: 4000,
    lab: 4000,
    total: 31000,
  },
  {
    className: "I - VII",
    admission: 15000,
    annual: 4000,
    monthly: 4000,
    stationery: 0,
    lab: 0,
    total: 23000,
  },
  {
    className: "VIII",
    admission: 15000,
    annual: 4000,
    monthly: 4500,
    stationery: 0,
    lab: 0,
    total: 23500,
  },
  {
    className: "IX - X",
    admission: 15000,
    annual: 4000,
    monthly: 5000,
    stationery: 0,
    lab: 3000,
    total: 27000,
  },
];

export default function FeesPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />

      <PageHeader
        title="Fee Information"
        description="View the available admission fee structure for the 2026–27 academic session."
      />

      <section className="px-6 py-16">
        <div className="mx-auto max-w-7xl">

          <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">

            <table className="w-full min-w-[900px] border-collapse">

              <thead>
                <tr className="bg-blue-700 text-left text-sm text-white">

                  <th className="px-5 py-4">Class</th>
                  <th className="px-5 py-4">Admission</th>
                  <th className="px-5 py-4">Annual</th>
                  <th className="px-5 py-4">Monthly</th>
                  <th className="px-5 py-4">Stationery</th>
                  <th className="px-5 py-4">Lab</th>
                  <th className="px-5 py-4">Total</th>

                </tr>
              </thead>

              <tbody>

                {feeData.map((fee) => (
                  <tr
                    key={fee.className}
                    className="border-b border-gray-100 text-sm"
                  >

                    <td className="px-5 py-4 font-semibold text-gray-900">
                      {fee.className}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      Rs. {fee.admission.toLocaleString()}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      Rs. {fee.annual.toLocaleString()}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      Rs. {fee.monthly.toLocaleString()}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {fee.stationery === 0
                        ? "N/A"
                        : `Rs. ${fee.stationery.toLocaleString()}`}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {fee.lab === 0
                        ? "N/A"
                        : `Rs. ${fee.lab.toLocaleString()}`}
                    </td>

                    <td className="px-5 py-4 font-bold text-blue-700">
                      Rs. {fee.total.toLocaleString()}
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

          <div className="mt-8 rounded-2xl bg-white p-8 shadow-sm">

            <h2 className="text-xl font-bold text-gray-900">
              Registration Fee
            </h2>

            <p className="mt-3 text-gray-600">
              Registration fee listed in the provided fee structure:
              <span className="font-semibold text-gray-900">
                {" "}Rs. 1,000
              </span>
            </p>

          </div>

          <div className="mt-6 rounded-xl bg-yellow-50 p-5 text-sm leading-6 text-yellow-900">
            The fee structure displayed here is based on the school's
            provided 2026–27 fee document. Parents should confirm the final
            payable amount with the school office.
          </div>

        </div>
      </section>

      <Footer />
    </main>
  );
}