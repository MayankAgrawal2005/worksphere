"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Users,
  FolderKanban,
  ShieldCheck,
  Bell,
  CheckSquare,
} from "lucide-react";

interface SidebarProps {
  role?: string;
}

const getNavigationByRole = (role?: string) => {
  const normalized = (role ?? "").toLowerCase();

  if (normalized.includes("admin")) {
    return [
      {
        title: "PLATFORM",
        items: [
          {
            label: "Admin Overview",
            href: "/admin/dashboard",
            icon: LayoutDashboard,
          },
          {
            label: "Organizations",
            href: "/admin/dashboard#organizations",
            icon: Building2,
          },
        ],
      },
    ];
  }

  if (normalized.includes("owner")) {
    return [
      {
        title: "OVERVIEW",
        items: [
          {
            label: "Owner Dashboard",
            href: "/owner/dashboard",
            icon: LayoutDashboard,
          },
        ],
      },
      {
        title: "ORGANIZATION",
        items: [
          {
            label: "Members",
            href: "/owner/members",
            icon: Users,
          },
          {
            label: "Teams",
            href: "/owner/teams",
            icon: Building2,
          },
          {
            label: "Projects",
            href: "/owner/projects",
            icon: FolderKanban,
          },
          {
            label: "Invitations",
            href: "/owner/invitations",
            icon: Bell,
          },
        ],
      },
    ];
  }

  if (normalized.includes("manager")) {
    return [
      {
        title: "DELIVERY",
        items: [
          {
            label: "Manager Dashboard",
            href: "/manager/dashboard",
            icon: LayoutDashboard,
          },
          {
            label: "Projects",
            href: "/manager/projects",
            icon: FolderKanban,
          },
          {
            label: "Teams",
            href: "/manager/teams",
            icon: Users,
          },
        ],
      },
    ];
  }

  if (normalized.includes("auditor")) {
    return [
      {
        title: "COMPLIANCE",
        items: [
          {
            label: "Auditor Dashboard",
            href: "/auditor/dashboard",
            icon: LayoutDashboard,
          },
          {
            label: "Projects (Read-Only)",
            href: "/auditor/projects",
            icon: ShieldCheck,
          },
        ],
      },
    ];
  }

  return [
    {
      title: "WORKSPACE",
      items: [
        {
          label: "Member Dashboard",
          href: "/member/dashboard",
          icon: LayoutDashboard,
        },
        {
          label: "My Projects",
          href: "/member/projects",
          icon: FolderKanban,
        },
        {
          label: "My Tasks",
          href: "/member/tasks",
          icon: CheckSquare,
        },
      ],
    },
  ];
};

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const navigation = getNavigationByRole(role);

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-slate-200 bg-white lg:flex">
      <Link
        href="/"
        className="flex h-16 items-center gap-3 border-b border-slate-200 px-6"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">
          W
        </div>
        <span className="text-xl font-bold text-slate-900">WorkSphere</span>
      </Link>

      <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
        {navigation.map((section) => (
          <div key={section.title}>
            <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-slate-400">
              {section.title}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (!item.href.endsWith("/dashboard") &&
                    !item.href.includes("#") &&
                    pathname.startsWith(`${item.href}/`));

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

      <div className="border-t border-slate-200 px-5 py-3 text-xs text-slate-400">
        {role || "WorkSphere Workspace"}
      </div>
    </aside>
  );
}
