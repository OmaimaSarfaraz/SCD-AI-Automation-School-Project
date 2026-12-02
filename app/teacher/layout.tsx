import TeacherSidebar from "@/components/TeacherSidebar";

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-100">
      <TeacherSidebar />

      <main className="ml-64 min-h-screen">
        {children}
      </main>
    </div>
  );
}