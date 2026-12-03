

"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    User,
    Mail,
    Lock,
    ShieldCheck,
    ArrowRight,
    Eye,
    EyeOff,
} from "lucide-react";

import { getCurrentUser } from "@/features/auth/auth.service";
import {
    verifyInvitation,
    registerFromInvitation,
} from "@/features/invitations/invitation.service";

interface InvitationDetails {
    email: string;
    role: "PROJECT_MANAGER" | "MEMBER" | "AUDITOR";
    organization: string;
    organizationId: string;
    expiresAt: string;
}

function InvitationRegistrationContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    const [invitation, setInvitation] =
        useState<InvitationDetails | null>(null);

    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Load invitation details
    useEffect(() => {
        const fetchInvitation = async () => {
            if (!token) {
                setError("Invitation token is missing.");
                setIsLoading(false);
                return;
            }

            try {
                const result = await verifyInvitation(token);
                setInvitation(result.data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to verify invitation."
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchInvitation();
    }, [token]);

    // Register new user and accept invitation
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setError("");

        if (!token) {
            setError("Invitation token is missing.");
            return;
        }

        if (name.trim().length < 3) {
            setError("Name must be at least 3 characters.");
            return;
        }

        if (password.length < 8 || password.length > 32) {
            setError("Password must be between 8 and 32 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setIsSubmitting(true);

            await registerFromInvitation({
                token,
                name,
                password,
            });

            // Check whether invitation details are available.
            if (!invitation) {
                throw new Error(
                    "Invitation details are not available."
                );
            }

            // Fetch the newly authenticated user using the JWT cookie.
            const currentUserResult = await getCurrentUser();

            const { memberships } = currentUserResult.data;

            // Find the membership for the invited organization.
            const acceptedMembership = memberships.find(
                (membership: {
                    organizationId: string;
                    role: string;
                }) =>
                    membership.organizationId ===
                    invitation.organizationId
            );

            if (!acceptedMembership) {
                throw new Error(
                    "Your organization membership could not be found."
                );
            }

            // Redirect according to the accepted invitation role.
            if (acceptedMembership.role === "PROJECT_MANAGER") {
                router.replace("/manager/dashboard");
            } else if (acceptedMembership.role === "MEMBER") {
                router.replace("/member/dashboard");
            } else if (acceptedMembership.role === "AUDITOR") {
                router.replace("/auditor/dashboard");
            }
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Registration failed. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <p className="text-sm text-slate-500">
                    Verifying your invitation...
                </p>
            </div>
        );
    }

    if (error && !invitation) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
                <div className="w-full max-w-md rounded-xl border bg-white p-7 text-center shadow-sm">
                    <ShieldCheck
                        size={36}
                        className="mx-auto text-red-500"
                    />

                    <h1 className="mt-4 text-xl font-bold text-slate-900">
                        Invitation Unavailable
                    </h1>

                    <p className="mt-2 text-sm text-red-600">
                        {error}
                    </p>

                    <Link
                        href="/login"
                        className="mt-5 inline-block text-sm font-semibold text-blue-600"
                    >
                        Go to Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
            <div className="w-full max-w-md">

                {/* Brand */}
                <div className="mb-6 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
                        W
                    </div>

                    <h1 className="mt-2 text-xl font-bold text-slate-900">
                        WorkSphere
                    </h1>

                    <p className="text-xs text-slate-500">
                        Join your organization
                    </p>
                </div>

                {/* Registration Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-slate-900">
                            Create Your Account
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Complete your registration to join{" "}
                            <span className="font-semibold text-slate-700">
                                {invitation?.organization}
                            </span>.
                        </p>
                    </div>

                    {/* Invitation Information */}
                    {invitation && (
                        <div className="mb-5 rounded-lg bg-blue-50 p-3">
                            <div className="flex items-center gap-2 text-sm text-blue-800">
                                <Mail size={16} />

                                <span className="font-medium break-all">
                                    {invitation.email}
                                </span>
                            </div>

                            <p className="mt-2 text-xs text-blue-700">
                                Assigned role:{" "}
                                <span className="font-semibold">
                                    {invitation.role.replaceAll("_", " ")}
                                </span>
                            </p>
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-4"
                    >

                        {/* Full Name */}
                        <div>
                            <label
                                htmlFor="name"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Full Name
                            </label>

                            <div className="relative">
                                <User
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    placeholder="Enter your full name"
                                    className="w-full rounded-lg border text-slate-900 border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="email"
                                    type="email"
                                    value={invitation?.email ?? ""}
                                    readOnly
                                    className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-slate-500"
                                />
                            </div>

                            <p className="mt-1 text-xs text-slate-400">
                                Your email is fixed to the invitation.
                            </p>
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Password
                            </label>

                            <div className="relative">
                                <Lock
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    placeholder="Create a password"
                                    className="w-full text-slate-400 rounded-lg border border-slate-300 py-2.5 pl-10 pr-11 text-sm outline-none focus:border-blue-500"
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>

                            <p className="mt-1 text-xs text-slate-400">
                                Password must be 8–32 characters.
                            </p>
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label
                                htmlFor="confirmPassword"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Confirm Password
                            </label>

                            <div className="relative">
                                <Lock
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="confirmPassword"
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={confirmPassword}
                                    onChange={(event) =>
                                        setConfirmPassword(event.target.value)
                                    }
                                    placeholder="Confirm your password"
                                    className="w-full text-slate-400 rounded-lg border border-slate-300 py-2.5 pl-10 pr-11 text-sm outline-none focus:border-blue-500"
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword
                                        )
                                    }
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                {error}
                            </p>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting
                                ? "Creating Account..."
                                : "Create Account & Accept Invitation"}

                            {!isSubmitting && <ArrowRight size={17} />}
                        </button>
                    </form>

                    <p className="mt-5 text-center text-sm text-slate-500">
                        Already have an account?{" "}
                        <Link
                            href={`/login?invitationToken=${encodeURIComponent(
                                token ?? ""
                            )}`}
                            className="font-semibold text-blue-600 hover:text-blue-700"
                        >
                            Sign In
                        </Link>
                    </p>
                </div>

                <p className="mt-5 text-center text-xs text-slate-400">
                    Secure registration powered by WorkSphere
                </p>
            </div>
        </div>
    );
}

export default function InvitationRegistrationPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-slate-50">
                    <p className="text-sm text-slate-500">
                        Loading registration page...
                    </p>
                </div>
            }
        >
            <InvitationRegistrationContent />
        </Suspense>
    );
}
