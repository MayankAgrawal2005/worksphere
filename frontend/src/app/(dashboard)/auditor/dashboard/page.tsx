
import DashboardGuard from "@/components/layout/dashboard-guard";
import DashboardShell from "@/components/layout/dashboard-shell";
import {
  ShieldCheck,
  ClipboardList,
  FileSearch,
  History,
} from "lucide-react";

export default function AuditorDashboard() {
  return (
    <DashboardGuard requiredRole="AUDITOR">
      <DashboardShell
        title="Auditor Dashboard"
        role="Auditor"
      >
        <div className="space-y-6">

          {/* Welcome Section */}
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome to WorkSphere!
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Review organization activities and monitor audit records.
            </p>
          </div>

          {/* Overview Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Audit Records</p>
                <ClipboardList className="text-blue-600" size={22} />
              </div>
              <h2 className="mt-3 text-2xl font-bold text-slate-900">—</h2>
              <p className="mt-1 text-xs text-slate-400">
                Records available for review
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Activities</p>
                <History className="text-purple-600" size={22} />
              </div>
              <h2 className="mt-3 text-2xl font-bold text-slate-900">—</h2>
              <p className="mt-1 text-xs text-slate-400">
                Organization activity history
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Pending Reviews</p>
                <FileSearch className="text-orange-600" size={22} />
              </div>
              <h2 className="mt-3 text-2xl font-bold text-slate-900">—</h2>
              <p className="mt-1 text-xs text-slate-400">
                Items awaiting review
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Audit Status</p>
                <ShieldCheck className="text-green-600" size={22} />
              </div>
              <h2 className="mt-3 text-2xl font-bold text-slate-900">
                —
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Current audit overview
              </p>
            </div>

          </div>

          {/* Audit Activity Section */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Recent Audit Activity
            </h2>

            <div className="mt-6 flex flex-col items-center justify-center py-10 text-center">
              <ShieldCheck size={40} className="text-slate-300" />

              <h3 className="mt-3 text-base font-semibold text-slate-700">
                No audit activity available
              </h3>

              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Organization audit records and activity history will
                appear here when they become available.
              </p>
            </div>
          </div>

          {/* Audit Access Information */}
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
            <h2 className="font-semibold text-blue-900">
              Auditor Access
            </h2>
            <p className="mt-1 text-sm text-blue-800">
              You have read-only access to permitted organization
              audit records and activities.
            </p>
          </div>

        </div>
      </DashboardShell>
    </DashboardGuard>
  );
}
