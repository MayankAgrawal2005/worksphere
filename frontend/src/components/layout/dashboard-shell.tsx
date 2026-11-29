
import type { ReactNode } from "react";
import Sidebar from "./sidebar";
import Navbar from "./navbar";

interface DashboardShellProps {
  children: ReactNode;
  title: string;
  role: string;
}

export default function DashboardShell({
  children,
  title,
  role,
}: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-slate-50">

      <Sidebar />

      <div className="lg:pl-64">
        <Navbar title={title} role={role} />

        <main className="min-h-[calc(100vh-64px)] p-6">
          {children}
        </main>
      </div>

    </div>
  );
}
