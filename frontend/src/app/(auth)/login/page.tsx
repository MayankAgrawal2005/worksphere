
// "use client";

// import { useState } from "react";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import { Eye, EyeOff } from "lucide-react";
// import { loginUser } from "@/features/auth/auth.service";



// export default function LoginPage() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [rememberMe, setRememberMe] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [isLoading, setIsLoading] = useState(false);


//   const router = useRouter();


// async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
//   e.preventDefault();
//   setError("");
//   setSuccess("");

//   // Step 1: Validate required fields
//   if (!email.trim() || !password) {
//     setError("Please enter your email and password.");
//     return;
//   }

//   // Step 2: Validate email
//   if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
//     setError("Please enter a valid email address.");
//     return;
//   }

//   // Step 3: Start loading
//   setIsLoading(true);

//   try {
//     // Step 4: Send login request to backend
//     const result = await loginUser({
//       email: email.trim(),
//       password,
//     });

//     // Step 5: Check backend response
//     console.log("Login successful:", result);

//      setSuccess("Login successful! Redirecting to your dashboard...");
//      const { user, memberships } = result.data;

//     if (user.platformRole === "PLATFORM_ADMIN") {
//      router.push("/admin/dashboard");
//     return;
//    }

//    // Organization owner dashboard
// const ownerMembership = memberships.find(
//   (membership: { role: string }) => membership.role === "ORG_OWNER"
// );

// if (ownerMembership) {
//   router.push("/owner/dashboard");
//   return;
// }

// setError("Your account does not have an owner or admin role.");
// setSuccess("");



//   } catch (error) {
//     // Step 6: Handle login errors
//     if (error instanceof Error) {
//       setError(error.message);
//     } else {
//       setError("Something went wrong. Please try again.");
//     }
//   } finally {
//     // Step 7: Stop loading
//     setIsLoading(false);
//   }
// }


//   return (
//     <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">

//       <div className="w-full max-w-md">

//         {/* Logo and Branding */}
//         <Link href="/" className="mb-8 flex items-center justify-center gap-3">
//           <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
//             W
//           </div>

//           <span className="text-2xl font-bold text-slate-900">
//             WorkSphere
//           </span>
//         </Link>

//         {/* Login Card */}
//         <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-lg shadow-slate-200/50 sm:p-10">

//           <div className="text-center">
//             <h1 className="text-3xl font-bold tracking-tight text-slate-900">
//               Welcome Back!
//             </h1>

//             <p className="mt-3 text-sm text-slate-500">
//               Login to access your WorkSphere account.
//             </p>
//           </div>

//           <form onSubmit={handleSubmit} className="mt-8 space-y-6">

//             {/* Email */}
//             <div>
//               <label
//                 htmlFor="email"
//                 className="mb-2 block text-sm font-semibold text-slate-700"
//               >
//                 Email Address
//               </label>

//               <input
//                 id="email"
//                 type="email"
//                 value={email}
//                 onChange={(e) => {
//                   setEmail(e.target.value);
//                   setError("");
//                 }}
//                 placeholder="Enter your email"
//                 autoComplete="email"
//                 className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//               />
//             </div>

//             {/* Password */}
//             <div>
//               <div className="mb-2 flex items-center justify-between">
//                 <label
//                   htmlFor="password"
//                   className="text-sm font-semibold text-slate-700"
//                 >
//                   Password
//                 </label>

//                 <Link
//                   href="/forgot-password"
//                   className="text-sm font-medium text-blue-600 hover:text-blue-700"
//                 >
//                   Forgot Password?
//                 </Link>
//               </div>

//               <div className="relative">
//                 <input
//                   id="password"
//                   type={showPassword ? "text" : "password"}
//                   value={password}
//                   onChange={(e) => {
//                     setPassword(e.target.value);
//                     setError("");
//                   }}
//                   placeholder="Enter your password"
//                   autoComplete="current-password"
//                   className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-12 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                 />

//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   aria-label={showPassword ? "Hide password" : "Show password"}
//                   className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
//                 >
//                   {showPassword ? (
//                     <EyeOff size={19} />
//                   ) : (
//                     <Eye size={19} />
//                   )}
//                 </button>
//               </div>
//             </div>

//             {/* Remember Me */}
//             <div className="flex items-center gap-2">
//               <input
//                 id="remember"
//                 type="checkbox"
//                 checked={rememberMe}
//                 onChange={(e) => setRememberMe(e.target.checked)}
//                 className="h-4 w-4 rounded border-slate-300 accent-blue-600"
//               />

//               <label
//                 htmlFor="remember"
//                 className="text-sm text-slate-600"
//               >
//                 Remember me
//               </label>
//             </div>

//             {/* Error */}
//             {error && (
//               <p
//                 role="alert"
//                 className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
//               >
//                 {error}
//               </p>
//             )}

//               {success && (
//               <p
//               role="status"
//               className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
//                {success}
//                </p>
//               )}

//             {/* Login Button */}
//             <button
//               type="submit"
//               disabled={isLoading}
//               className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white shadow-md shadow-blue-100 transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
//             >
//               {isLoading ? "Logging in..." : "Login"}
//             </button>

//           </form>

//           {/* Signup */}
//           <p className="mt-7 text-center text-sm text-slate-500">
//             Don't have an account?{" "}
//             <Link
//               href="/signup"
//               className="font-semibold text-blue-600 hover:text-blue-700"
//             >
//               Sign Up
//             </Link>
//           </p>
//         </div>

//         {/* Back to Home */}
//         <div className="mt-6 text-center">
//           <Link
//             href="/"
//             className="text-sm text-slate-500 hover:text-blue-600"
//           >
//             ← Back to Home
//           </Link>
//         </div>

//       </div>
//     </main>
//   );
// }


"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { loginUser } from "@/features/auth/auth.service";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Step 1: Validate required fields
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    // Step 2: Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Step 3: Start loading
    setIsLoading(true);

    try {
      // Step 4: Send login request to backend
      const result = await loginUser({
        email: email.trim(),
        password,
      });

      console.log("Login successful:", result);

      const { user, memberships } = result.data;

      // Step 5: Platform Admin
      if (user.platformRole === "PLATFORM_ADMIN") {
        setSuccess("Login successful! Redirecting...");
        router.replace("/admin/dashboard");
        return;
      }

      // Step 6: Organization Owner
      const ownerMembership = memberships.find(
        (membership: { role: string }) =>
          membership.role === "ORG_OWNER"
      );

      if (ownerMembership) {
        setSuccess("Login successful! Redirecting...");
        router.replace("/owner/dashboard");
        return;
      }

      // Step 7: Project Manager
      const managerMembership = memberships.find(
        (membership: { role: string }) =>
          membership.role === "PROJECT_MANAGER"
      );

      if (managerMembership) {
        setSuccess("Login successful! Redirecting...");
        router.replace("/manager/dashboard");
        return;
      }

      // Step 8: Member
      const memberMembership = memberships.find(
        (membership: { role: string }) =>
          membership.role === "MEMBER"
      );

      if (memberMembership) {
        setSuccess("Login successful! Redirecting...");
        router.replace("/member/dashboard");
        return;
      }

      // Step 9: Auditor
      const auditorMembership = memberships.find(
        (membership: { role: string }) =>
          membership.role === "AUDITOR"
      );

      if (auditorMembership) {
        setError("Auditor dashboard is not available yet.");
        return;
      }

      // Step 10: No valid role
      setError("Your account does not have an assigned dashboard role.");

    } catch (error) {
      // Handle login errors
      if (error instanceof Error) {
        setError(error.message);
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

        {/* Logo and Branding */}
        <Link href="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
            W
          </div>

          <span className="text-2xl font-bold text-slate-900">
            WorkSphere
          </span>
        </Link>

        {/* Login Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-lg shadow-slate-200/50 sm:p-10">

          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome Back!
            </h1>

            <p className="mt-3 text-sm text-slate-500">
              Login to access your WorkSphere account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">

            {/* Email */}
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

            {/* Password */}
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
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me */}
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

            {/* Error */}
            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            {/* Success */}
            {success && (
              <p
                role="status"
                className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
              >
                {success}
              </p>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white shadow-md shadow-blue-100 transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Logging in..." : "Login"}
            </button>

          </form>

          {/* Signup */}
          <p className="mt-7 text-center text-sm text-slate-500">
            Don't have an account?{" "}
            <Link
              href="/signup"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Sign Up
            </Link>
          </p>
        </div>

        {/* Back to Home */}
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
