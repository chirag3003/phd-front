import Sidebar from "@/components/sidebar"; 

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gray-100">
    
      <Sidebar />

      {/* B. The Main Content Area */}
      {/* ml-64 pushes the content over so it's not hidden behind the fixed sidebar */}
      <main className="flex-1 md:ml-64 p-8">
        {children}
      </main>
    </div>
  )};