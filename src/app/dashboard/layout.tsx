import Sidebar from "@/components/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      {/* Main content — offset by sidebar width on md+, add top padding on mobile for hamburger */}
      <main className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8 pt-16 md:pt-6">
        {children}
      </main>
    </div>
  );
}
