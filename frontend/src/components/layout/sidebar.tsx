
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Users,
  FolderKanban,
  CheckSquare,
  Settings,
  ShieldCheck,
  BriefcaseBusiness,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "WORKSPACE",
    items: [
      { label: "Organizations", href: "#organizations", icon: Building2 },
      { label: "Projects", href: "#projects", icon: FolderKanban },
      { label: "Tasks", href: "#tasks", icon: CheckSquare },
      { label: "Team Members", href: "#members", icon: Users },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-slate-200 bg-white lg:flex">

      {/* Logo */}
      <Link href="/" className="flex h-16 items-center gap-3 border-b px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">
          W
        </div>
        <span className="text-xl font-bold text-slate-900">
          WorkSphere
        </span>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">

        {navigation.map((section) => (
          <div key={section.title}>
            <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-slate-400">
              {section.title}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-blue-50 text-blue-600"
                        : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
                    }`}
                  >
                    <Icon size={19} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

      </nav>

      {/* Bottom Settings */}
      <div className="border-t p-4">
        <Link
          href="#settings"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <Settings size={19} />
          Settings
        </Link>
      </div>

    </aside>
  );
}
