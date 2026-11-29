'use client'
import Link from "next/link";
import {
  ShieldAlert,
  ArrowLeft,
  Home,
} from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">

      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

        {/* Icon */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
          <ShieldAlert size={34} className="text-red-500" />
        </div>

        {/* Error Code */}
        <h1 className="mt-6 text-5xl font-bold text-slate-900">
          403
        </h1>

        {/* Heading */}
        <h2 className="mt-3 text-xl font-semibold text-slate-800">
          Access Denied
        </h2>

        {/* Description */}
        <p className="mt-3 text-sm leading-6 text-slate-500">
          Sorry, you don't have permission to access this page.
          Please contact your administrator if you believe this is a mistake.
        </p>

        {/* Buttons */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">

          <Link
            href="/"
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Home size={17} />
            Go to Home
          </Link>

          <button
            onClick={() => window.history.back()}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            Go Back
          </button>

        </div>

      </div>

    </div>
  );
}
