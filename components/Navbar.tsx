import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">

        <Link
          href="/"
          className="text-xl font-bold text-blue-700"
        >
          Kids Zone Grammar School
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium">

          <Link
            href="/"
            className="text-gray-700 hover:text-blue-700"
          >
            Home
          </Link>

          <Link
            href="/admissions"
            className="text-gray-700 hover:text-blue-700"
          >
            Admissions
          </Link>

          <Link
            href="/academics"
            className="text-gray-700 hover:text-blue-700"
          >
            Academics
          </Link>

          <Link
            href="/fees"
            className="text-gray-700 hover:text-blue-700"
          >
            Fees
          </Link>

          <Link
            href="/holidays"
            className="text-gray-700 hover:text-blue-700"
          >
            Holidays
          </Link>

          <Link
            href="/announcements"
            className="text-gray-700 hover:text-blue-700"
          >
            Announcements
          </Link>

          <Link
            href="/faq"
            className="text-gray-700 hover:text-blue-700"
          >
            FAQ
          </Link>

          <Link
            href="/leave"
            className="text-gray-700 hover:text-blue-700"
          >
            Leave Application
          </Link>

          <Link
            href="/apply"
            className="rounded-lg bg-blue-700 px-4 py-2 text-white hover:bg-blue-800"
          >
            Apply Online
          </Link>

          <Link
            href="/login"
            className="rounded-lg border border-blue-700 px-4 py-2 text-blue-700 hover:bg-blue-50"
          >
            🔐 Staff Login
          </Link>

        </div>

      </div>
    </nav>
  );
}