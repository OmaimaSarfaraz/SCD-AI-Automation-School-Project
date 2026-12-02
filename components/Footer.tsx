export default function Footer() {
  return (
    <footer className="bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-12">

        <div className="grid gap-10 md:grid-cols-3">

          <div>
            <h2 className="text-xl font-bold">
              Kids Zone Grammar School
            </h2>

            <p className="mt-4 max-w-md text-sm leading-6 text-slate-300">
              A school information and operations platform designed to make
              important school services easier to access for parents,
              students, teachers, and management.
            </p>
          </div>

          <div>
            <h3 className="font-semibold">
              Quick Links
            </h3>

            <div className="mt-4 space-y-2 text-sm text-slate-300">

              <a
                href="/"
                className="block hover:text-white"
              >
                Home
              </a>

              <a
                href="/admissions"
                className="block hover:text-white"
              >
                Admissions
              </a>

              <a
                href="/academics"
                className="block hover:text-white"
              >
                Academics
              </a>

              <a
                href="/fees"
                className="block hover:text-white"
              >
                Fee Information
              </a>

              <a
                href="/faq"
                className="block hover:text-white"
              >
                FAQ
              </a>

            </div>
          </div>

          <div>
            <h3 className="font-semibold">
              Contact
            </h3>

            <div className="mt-4 space-y-2 text-sm leading-6 text-slate-300">

              <p>
                PLOT # B-81 & B-100,
                <br />
                Sector 51B, Korangi No. 6,
                <br />
                Karachi
              </p>

              <p>
                Phone: 03162719214
              </p>

              <p>
                Email: kzgs81@gmail.com
              </p>

            </div>
          </div>

        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-sm text-slate-400">
          © 2026 Kids Zone Grammar School. All rights reserved.
        </div>

      </div>
    </footer>
  );
}