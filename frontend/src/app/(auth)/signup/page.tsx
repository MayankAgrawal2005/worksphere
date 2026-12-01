
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { registerOwner } from "@/features/auth/auth.service";
export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

 const router = useRouter();

  
async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setError("");
  setSuccess("");

  // Step 1: Validate required fields
  if ( !name.trim() ||!email.trim() ||!organizationName.trim() ||!password ||!confirmPassword) {
    setError("Please fill in all required fields.");
    return;
  }

  // Step 2: Validate email
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError("Please enter a valid email address.");
    return;
  }

  // Step 3: Validate password length
  if (password.length < 8) {
    setError("Password must contain at least 8 characters.");
    return;
  }

  // Step 4: Check password confirmation
  if (password !== confirmPassword) {
    setError("Passwords do not match.");
    return;
  }

  // Step 5: Check terms acceptance
  if (!acceptedTerms) {
    setError("Please accept the terms and conditions.");
    return;
  }

  // Step 6: Send registration request
  setIsLoading(true);

  try {
    const result = await registerOwner({
      name: name.trim(),
      email: email.trim(),
      password,
      organizationName: organizationName.trim(),
    });

    console.log("Registration successful:", result);

setSuccess("Registration successful! Redirecting to login...");

setTimeout(() => {
  router.push("/login");
}, 2000);

  } catch (error) {
    setSuccess("")
    if (error instanceof Error) {
      setError(error.message);
    } else {
      setError("Something went wrong. Please try again.");
    }
  } finally {
    setIsLoading(false);
  }
}



  const inputClass =
    "w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-1.5 block text-sm font-semibold text-slate-700";


  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-5">

      <div className="w-full max-w-2xl">

        {/* Logo */}
        <Link href="/" className="mb-5 flex items-center justify-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
            W
          </div>
          <span className="text-2xl font-bold text-slate-900">
            WorkSphere
          </span>
        </Link>

        {/* Signup Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-8">

          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold text-slate-900">
              Create Account
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Get started with your WorkSphere account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name and Email */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className={labelClass}>
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  className={inputClass}
                />
              </div>



              <div>
                <label htmlFor="email" className={labelClass}>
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
                  className={inputClass}
                />
              </div>


              
            </div>


            {/* Organization Name */}
<div>
  <label htmlFor="organizationName" className={labelClass}>
    Organization Name
  </label>

  <input
    id="organizationName"
    type="text"
    value={organizationName}
    onChange={(e) => {
      setOrganizationName(e.target.value);
      setError("");
    }}
    placeholder="Enter your organization name"
    autoComplete="organization"
    className={inputClass}
  />
</div>

            {/* Password and Confirm Password */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    className={`${inputClass} pr-11`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Minimum 8 characters.
                </p>
              </div>

              <div>
                <label htmlFor="confirmPassword" className={labelClass}>
                  Confirm Password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    className={`${inputClass} pr-11`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Terms */}
            <div className="flex items-center gap-2 pt-1">
              <input
                id="terms"
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  setError("");
                }}
                className="h-4 w-4 accent-blue-600"
              />
              <label htmlFor="terms" className="text-sm text-slate-600">
                I agree to the Terms and Conditions and Privacy Policy.
              </label>
            </div>

            {/* Error */}
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {success && (
            <p
           role="status"
              className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {success}
           </p>
              )}

            {/* Submit */}
         <button
  type="submit"
  disabled={isLoading}
  className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
>
  {isLoading ? "Creating Account..." : "Create Account"}
</button>

          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-700">
              Login
            </Link>
          </p>
        </div>

        <div className="mt-4 text-center">
          <Link href="/" className="text-sm text-slate-500 hover:text-blue-600">
            ← Back to Home
          </Link>
        </div>

      </div>
    </main>
  );
}
