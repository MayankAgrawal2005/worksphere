"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { loginUser, getCurrentUser } from "@/features/auth/auth.service";
import { acceptInvitation } from "@/features/invitations/invitation.service";
import { useAutoClearMessage } from "@/lib/use-auto-clear-message";

interface MembershipItem {
  organizationId?: string;
  role: string;
}

const getDashboardPathForRole = (role: string): string | null => {
  switch (role) {
    case "ORG_OWNER":
      return "/owner/dashboard";
    case "PROJECT_MANAGER":
      return "/manager/dashboard";
    case "MEMBER":
      return "/member/dashboard";
    case "AUDITOR":
      return "/auditor/dashboard";
    default:
      return null;
  }
};

function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const invitationToken = searchParams.get("invitationToken");

  const clearError = useCallback(() => setError(""), []);
  const clearSuccess = useCallback(() => setSuccess(""), []);
  useAutoClearMessage(error, clearError, 2000);
  useAutoClearMessage(success, clearSuccess, 2000);

  useEffect(() => {
    const handlePageShow = () => {
      setError("");
      setSuccess("");
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      setError("");
      setSuccess("");
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);

    try {
      const result = await loginUser({
        email: email.trim(),
        password,
      });

      let { user, memberships } = result.data as {
        user: { platformRole: string | null };
        memberships: MembershipItem[];
      };

      // If arriving from an invitation link, accept it immediately after login
      if (invitationToken) {
        const acceptResult = await acceptInvitation(invitationToken);
        const acceptedRole = acceptResult?.data?.membership?.role;
        const refreshed = await getCurrentUser();
        user = refreshed.data.user;
        memberships = refreshed.data.memberships;

        const invitedDashboard = acceptedRole
          ? getDashboardPathForRole(acceptedRole)
          : null;

        if (invitedDashboard) {
          setSuccess("Invitation accepted! Redirecting...");
          router.replace(invitedDashboard);
          return;
        }
      }

      if (user.platformRole === "PLATFORM_ADMIN") {
        setSuccess("Login successful! Redirecting...");
        router.replace("/admin/dashboard");
        return;
      }

      const priorityRoles = [
        "ORG_OWNER",
        "PROJECT_MANAGER",
        "MEMBER",
        "AUDITOR",
      ];

      for (const role of priorityRoles) {
        const matched = memberships.find((m) => m.role === role);
        if (matched) {
          const targetPath = getDashboardPathForRole(role);
          if (targetPath) {
            setSuccess("Login successful! Redirecting...");
            router.replace(targetPath);
            return;
          }
        }
      }

      setError("Your account does not have an assigned dashboard role.");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
            W
          </div>

          <span className="text-2xl font-bold text-slate-900">WorkSphere</span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-lg shadow-slate-200/50 sm:p-10">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome Back!
            </h1>

            <p className="mt-3 text-sm text-slate-500">
              {invitationToken
                ? "Sign in to accept your WorkSphere invitation."
                : "Login to access your WorkSphere account."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="Enter your email"
                autoComplete="email"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-12 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="remember"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-blue-600"
              />

              <label htmlFor="remember" className="text-sm text-slate-600">
                Remember me
              </label>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            {success && (
              <p
                role="status"
                className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
              >
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white shadow-md shadow-blue-100 transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-500">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Sign Up
            </Link>
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-sm text-slate-500 hover:text-blue-600"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="text-sm text-slate-500">Loading login...</p>
        </main>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
