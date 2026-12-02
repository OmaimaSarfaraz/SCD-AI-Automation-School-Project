import { supabaseServer } from "@/lib/supabaseServer";
import HolidayCreateForm from "./HolidayCreateForm";

export default async function AdminHolidaysPage() {
  const { data: holidays, error } = await supabaseServer
    .from("holidays")
    .select("*")
    .order("start_date", { ascending: true });

  return (
    <section className="px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Management
          </p>

          <h1 className="mt-2 text-4xl font-bold text-gray-900">
            Holiday Calendar
          </h1>

          <p className="mt-2 text-gray-600">
            View the school holiday and vacation schedule.
          </p>
        </div>

        {error ? (
          <div className="rounded-xl bg-red-50 p-6 text-red-700">
            <h2 className="font-semibold">
              Unable to load holidays.
            </h2>

            <p className="mt-2 text-sm">
              {error.message}
            </p>
          </div>
        ) : !holidays || holidays.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              No Holidays Found
            </h2>

            <p className="mt-3 text-gray-600">
              Holiday records will appear here once they are available.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
            {holidays.map((holiday, index) => (
              <div
                key={holiday.id}
                className={`flex flex-col gap-3 px-6 py-5 md:flex-row md:items-center md:justify-between ${
                  index !== holidays.length - 1
                    ? "border-b border-gray-100"
                    : ""
                }`}
              >
                <div>
                  <h2 className="font-semibold text-gray-900">
                    {holiday.holiday_name}
                  </h2>

                  {holiday.description && (
                    <p className="mt-1 text-sm text-gray-600">
                      {holiday.description}
                    </p>
                  )}
                </div>

                <div className="text-sm font-medium text-blue-700 md:text-right">
                  {holiday.start_date === holiday.end_date
                    ? holiday.start_date
                    : `${holiday.start_date} to ${holiday.end_date}`}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}