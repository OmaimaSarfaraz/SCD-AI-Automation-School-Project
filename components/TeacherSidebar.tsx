"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

const menuItems = [
  {
    name: "Dashboard",
    href: "/teacher",
  },
  {
    name: "Attendance",
    href: "/teacher/attendance",
  },
  {
    name: "AI Teacher Assistant",
    href: "/teacher/teacher-assistant",
  },
];

export default function TeacherSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await supabaseBrowser.auth.signOut();

    router.replace("/login");
    router.refresh();
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900 text-white flex flex-col">
      <div className="px-6 py-6 border-b border-slate-700">
        <h1 className="text-xl font-bold">
          School Management
        </h1>

        <p className="text-sm text-slate-400 mt-1">
          Teacher Portal
        </p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {menuItems.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-lg px-4 py-3 text-sm transition ${
                active
                  ? "bg-slate-700 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-medium hover:bg-red-700"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}