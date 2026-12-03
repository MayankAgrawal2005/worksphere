"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, LogOut, UserCircle } from "lucide-react";
import { logoutUser } from "@/features/auth/auth.service";
import { useSession } from "@/features/auth/session-context";

interface NavbarProps {
  title: string;
  role: string;
}

export default function Navbar({ title, role }: NavbarProps) {
  const router = useRouter();
  const { user, memberships, activeOrganizationId, setActiveOrganizationId } =
    useSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logoutUser();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
      router.replace("/login");
    }
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div>
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
        <p className="text-xs text-slate-500">WorkSphere / {role}</p>
      </div>

      <div className="flex items-center gap-4">
        {memberships.length > 1 && activeOrganizationId && (
          <select
            aria-label="Active Organization"
            value={activeOrganizationId}
            onChange={(e) => setActiveOrganizationId(e.target.value)}
            className="hidden rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-blue-500 md:block"
          >
            {memberships.map((membership) => (
              <option
                key={membership.organizationId}
                value={membership.organizationId}
              >
                {membership.organizationName} (
                {membership.role.replaceAll("_", " ")})
              </option>
            ))}
          </select>
        )}

        <button
          type="button"
          aria-label="Notifications"
          className="text-slate-500 hover:text-blue-600"
        >
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
          <UserCircle size={30} className="text-slate-500" />

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {user?.name || "Authenticated User"}
            </p>
            <p className="text-xs text-slate-500">{user?.email || role}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
        >
          <LogOut size={15} />
          {isLoggingOut ? "Signing out..." : "Logout"}
        </button>
      </div>
    </header>
  );
}
