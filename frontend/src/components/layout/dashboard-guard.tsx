
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/features/auth/auth.service";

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

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const result = await getCurrentUser();

        const { user, memberships } = result.data;

        // Check platform admin role
        if (user.platformRole === requiredRole) {
          setIsAuthorized(true);
          return;
        }

        // Check organization membership role
        const hasRequiredRole = memberships.some(
          (membership: { role: string }) =>
            membership.role === requiredRole
        );

        if (hasRequiredRole) {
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
        <p className="text-sm text-slate-500">
          Verifying your session...
        </p>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return <>{children}</>;
}
