// "use client";
// import { useEffect, useState } from "react";
// import Link from "next/link";
// import { useSearchParams } from "next/navigation";
// import {Building2,Mail,ShieldCheck,Clock,ArrowRight,CheckCircle2,} from "lucide-react";
// import { verifyInvitation } from "@/features/invitations/invitation.service";


// // Matches the actual response from POST /api/invitations/verify
// interface InvitationDetails {
//   email: string;
//   role: "PROJECT_MANAGER" | "MEMBER" | "AUDITOR";
//   organization: string;
//   organizationId: string;
//   expiresAt: string;
// }

// export default function AcceptInvitationPage() {
//   const searchParams = useSearchParams();
//   const token = searchParams.get("token");

//   const [invitation, setInvitation] =
//     useState<InvitationDetails | null>(null);

//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState("");

//   // Verify invitation when the page loads
//   useEffect(() => {
//     const checkInvitation = async () => {
//       if (!token) {
//         setError("Invitation token is missing.");
//         setIsLoading(false);
//         return;
//       }

//       try {
//         const result = await verifyInvitation(token);

//         setInvitation(result.data);
//       } catch (err) {
//         setError(
//           err instanceof Error
//             ? err.message
//             : "Unable to verify invitation."
//         );
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     checkInvitation();
//   }, [token]);

//   // Loading state
//   if (isLoading) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
//         <div className="text-center">
//           <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

//           <p className="mt-3 text-sm text-slate-500">
//             Verifying your invitation...
//           </p>
//         </div>
//       </div>
//     );
//   }

//   // Error state
//   if (error || !invitation) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
//         <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
//           <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
//             <ShieldCheck size={25} className="text-red-500" />
//           </div>

//           <h1 className="mt-4 text-xl font-bold text-slate-900">
//             Invitation Unavailable
//           </h1>

//           <p className="mt-2 text-sm text-red-600">
//             {error || "This invitation is no longer available."}
//           </p>

//           <Link
//             href="/login"
//             className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
//           >
//             Go to Login
//             <ArrowRight size={16} />
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   // Format role for display
//   const roleName = invitation.role.replaceAll("_", " ");

//   // Preserve token for the next steps
//   const invitationToken = token ?? "";

//   return (
//     <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-6">

//       <div className="w-full max-w-xl">

//         {/* WorkSphere Brand */}
//         <div className="mb-5 flex flex-col items-center">
//           <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white shadow-sm">
//             W
//           </div>

//           <h2 className="mt-2 text-lg font-bold text-slate-900">
//             WorkSphere
//           </h2>

//           <p className="text-xs text-slate-500">
//             Project management made simple
//           </p>
//         </div>

//         {/* Invitation Card */}
//         <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

//           {/* Header */}
//           <div className="border-b border-slate-100 px-6 py-5 text-center">
//             <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-50">
//               <CheckCircle2
//                 size={27}
//                 className="text-green-600"
//               />
//             </div>

//             <h1 className="mt-3 text-2xl font-bold text-slate-900">
//               You're Invited!
//             </h1>

//             <p className="mt-1 text-sm text-slate-500">
//               Your invitation has been successfully verified.
//             </p>
//           </div>

//           {/* Invitation Details */}
//           <div className="space-y-4 px-6 py-5">

//             {/* Organization */}
//             <div className="flex items-center gap-3">
//               <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50">
//                 <Building2
//                   size={20}
//                   className="text-blue-600"
//                 />
//               </div>

//               <div className="min-w-0">
//                 <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
//                   Organization
//                 </p>

//                 <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
//                   {invitation.organization}
//                 </p>
//               </div>
//             </div>

//             {/* Invited Email */}
//             <div className="flex items-center gap-3">
//               <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-50">
//                 <Mail
//                   size={20}
//                   className="text-purple-600"
//                 />
//               </div>

//               <div className="min-w-0">
//                 <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
//                   Invited Email
//                 </p>

//                 <p className="mt-0.5 break-all text-sm font-semibold text-slate-900">
//                   {invitation.email}
//                 </p>
//               </div>
//             </div>

//             {/* Assigned Role */}
//             <div className="flex items-center gap-3">
//               <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-50">
//                 <ShieldCheck
//                   size={20}
//                   className="text-orange-600"
//                 />
//               </div>

//               <div>
//                 <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
//                   Assigned Role
//                 </p>

//                 <p className="mt-0.5 text-sm font-semibold text-slate-900">
//                   {roleName}
//                 </p>
//               </div>
//             </div>

//             {/* Invitation Expiry */}
//             <div className="flex items-center gap-3">
//               <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50">
//                 <Clock
//                   size={20}
//                   className="text-green-600"
//                 />
//               </div>

//               <div>
//                 <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
//                   Invitation Expires
//                 </p>

//                 <p className="mt-0.5 text-sm font-semibold text-slate-900">
//                   {new Date(invitation.expiresAt).toLocaleString()}
//                 </p>
//               </div>
//             </div>

//             {/* Registration and Login Options */}
//             <div className="border-t border-slate-100 pt-4">
//               <h3 className="text-base font-bold text-slate-900">
//                 Continue to WorkSphere
//               </h3>

//               <p className="mt-1 text-sm text-slate-500">
//                 Create your account or sign in to accept this invitation.
//               </p>

//               {/* New User Registration */}
//               <Link
//                 href={`/accept-invitation/register?token=${encodeURIComponent(invitationToken)}`}
//                 className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
//               >
//                 Create New Account
//                 <ArrowRight size={17} />
//               </Link>

//               {/* Existing User Login */}
//               <p className="mt-3 text-center text-sm text-slate-500">
//                 Already have an account?{" "}
//                 <Link
//                   href={`/login?invitationToken=${encodeURIComponent(invitationToken)}`}
//                   className="font-semibold text-blue-600 hover:text-blue-700"
//                 >
//                   Sign In
//                 </Link>
//               </p>
//             </div>

//           </div>
//         </div>

//         {/* Footer */}
//         <p className="mt-4 text-center text-xs text-slate-400">
//           Secure invitation powered by WorkSphere
//         </p>

//       </div>
//     </div>
//   );
// }

"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Building2,
  Mail,
  ShieldCheck,
  Clock,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import { verifyInvitation } from "@/features/invitations/invitation.service";

// Matches the actual response from POST /api/invitations/verify
interface InvitationDetails {
  email: string;
  role: "PROJECT_MANAGER" | "MEMBER" | "AUDITOR";
  organization: string;
  organizationId: string;
  expiresAt: string;
}

// Component that uses useSearchParams()
function AcceptInvitationContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [invitation, setInvitation] =
    useState<InvitationDetails | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Verify invitation when the page loads
  useEffect(() => {
    const checkInvitation = async () => {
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

    checkInvitation();
  }, [token]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-3 text-sm text-slate-500">
            Verifying your invitation...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !invitation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
            <ShieldCheck size={25} className="text-red-500" />
          </div>

          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Invitation Unavailable
          </h1>

          <p className="mt-2 text-sm text-red-600">
            {error || "This invitation is no longer available."}
          </p>

          <Link
            href="/login"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Go to Login
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  const roleName = invitation.role.replaceAll("_", " ");
  const invitationToken = token ?? "";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-6">
      <div className="w-full max-w-xl">

        {/* WorkSphere Brand */}
        <div className="mb-5 flex flex-col items-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white shadow-sm">
            W
          </div>

          <h2 className="mt-2 text-lg font-bold text-slate-900">
            WorkSphere
          </h2>

          <p className="text-xs text-slate-500">
            Project management made simple
          </p>
        </div>

        {/* Invitation Card */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Header */}
          <div className="border-b border-slate-100 px-6 py-5 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-50">
              <CheckCircle2 size={27} className="text-green-600" />
            </div>

            <h1 className="mt-3 text-2xl font-bold text-slate-900">
              You're Invited!
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Your invitation has been successfully verified.
            </p>
          </div>

          {/* Invitation Details */}
          <div className="space-y-4 px-6 py-5">

            {/* Organization */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                <Building2 size={20} className="text-blue-600" />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Organization
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                  {invitation.organization}
                </p>
              </div>
            </div>

            {/* Invited Email */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-50">
                <Mail size={20} className="text-purple-600" />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Invited Email
                </p>
                <p className="mt-0.5 break-all text-sm font-semibold text-slate-900">
                  {invitation.email}
                </p>
              </div>
            </div>

            {/* Assigned Role */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-50">
                <ShieldCheck size={20} className="text-orange-600" />
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Assigned Role
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  {roleName}
                </p>
              </div>
            </div>

            {/* Invitation Expiry */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50">
                <Clock size={20} className="text-green-600" />
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Invitation Expires
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  {new Date(invitation.expiresAt).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Registration and Login Options */}
            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-base font-bold text-slate-900">
                Continue to WorkSphere
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Create your account or sign in to accept this invitation.
              </p>

              <Link
                href={`/accept-invitation/register?token=${encodeURIComponent(invitationToken)}`}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Create New Account
                <ArrowRight size={17} />
              </Link>

              <p className="mt-3 text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link
                  href={`/login?invitationToken=${encodeURIComponent(invitationToken)}`}
                  className="font-semibold text-blue-600 hover:text-blue-700"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-4 text-center text-xs text-slate-400">
          Secure invitation powered by WorkSphere
        </p>
      </div>
    </div>
  );
}

// Page component with Suspense boundary
export default function AcceptInvitationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="text-sm text-slate-500">
            Loading invitation...
          </p>
        </div>
      }
    >
      <AcceptInvitationContent />
    </Suspense>
  );
}
