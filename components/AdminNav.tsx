"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/admissions", label: "Admissions" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/admin/teacher-assistant", label: "Teacher Assistant" },
  { href: "/admin/attendance", label: "Attendance" },
  { href: "/admin/fees", label: "Fees" },
  { href: "/admin/leave", label: "Leave" },
  { href: "/admin/notifications", label: "Notifications" },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <aside className="w-full border-b bg-white lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
      <div className="p-5">
        <Link href="/admin" className="block">
          <h1 className="text-xl font-bold text-blue-700">
            Kids Zone
          </h1>

          <p className="text-sm font-medium text-gray-600">
            Grammar School
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Admin Panel
          </p>
        </Link>
      </div>

      <nav className="flex gap-2 overflow-x-auto px-4 pb-4 lg:block lg:space-y-1 lg:overflow-visible">
        {links.map((link) => {
          const isActive =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block whitespace-nowrap rounded-lg px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-50 hover:text-blue-700"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <button
          onClick={handleLogout}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}