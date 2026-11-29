
import { Bell, Search, UserCircle } from "lucide-react";

interface NavbarProps {
  title: string;
  role: string;
}

export default function Navbar({ title, role }: NavbarProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">

      <div>
        <h1 className="text-lg font-semibold text-slate-900">
          {title}
        </h1>
        <p className="text-xs text-slate-500">
          WorkSphere / {role}
        </p>
      </div>

      <div className="flex items-center gap-5">

        <button type="button" aria-label="Search" className="text-slate-500 hover:text-blue-600">
          <Search size={20} />
        </button>

        <button type="button" aria-label="Notifications" className="text-slate-500 hover:text-blue-600">
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-2 border-l pl-4">
          <UserCircle size={30} className="text-slate-500" />

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              Demo User
            </p>
            <p className="text-xs text-slate-500">
              {role}
            </p>
          </div>
        </div>

      </div>
    </header>
  );
}
