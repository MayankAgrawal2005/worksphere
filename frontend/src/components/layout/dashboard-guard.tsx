"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getCurrentUser,
  type MembershipSummary,
  type UserSummary,
} from "@/features/auth/auth.service";
import { SessionProvider } from "@/features/auth/session-context";

interface DashboardGuardProps {
  children: React.ReactNode;
  requiredRole: string;
}

export default function DashboardGuard({
  children,
  requiredRole,
}: DashboardGuardProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [user, setUser] = useState<UserSummary | null>(null);
  const [memberships, setMemberships] = useState<MembershipSummary[]>([]);
  const [activeOrganizationId, setActiveOrganizationId] = useState<
    string | null
  >(null);

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const result = await getCurrentUser();
        const {
          user: currentUser,
          memberships: userMemberships,
        }: {
          user: UserSummary;
          memberships: MembershipSummary[];
        } = result.data;

        setUser(currentUser);
        setMemberships(userMemberships);

        if (currentUser.platformRole === requiredRole) {
          setIsAuthorized(true);
          return;
        }

        const matchingMembership = userMemberships.find(
          (membership) =>
            membership.role === requiredRole &&
            membership.organizationStatus !== "SUSPENDED"
        );

        if (matchingMembership) {
          setActiveOrganizationId(matchingMembership.organizationId);
          setIsAuthorized(true);
        } else {
          router.replace("/unauthorized");
        }
      } catch (error) {
        console.error("Session verification failed:", error);
        router.replace("/login");
      } finally {
        setIsLoading(false);
      }
    };

    verifyUser();
  }, [requiredRole, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-slate-500">Verifying your session...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return (
    <SessionProvider
      value={{
        user,
        memberships,
        activeOrganizationId,
        setActiveOrganizationId,
      }}
    >
      {children}
    </SessionProvider>
  );
}
