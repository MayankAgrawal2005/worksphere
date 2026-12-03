"use client";

import { createContext, useContext } from "react";
import type {
  UserSummary,
  MembershipSummary,
} from "@/features/auth/auth.service";

export interface SessionContextValue {
  user: UserSummary | null;
  memberships: MembershipSummary[];
  activeOrganizationId: string | null;
  setActiveOrganizationId: (organizationId: string) => void;
}

const SessionContext = createContext<SessionContextValue>({
  user: null,
  memberships: [],
  activeOrganizationId: null,
  setActiveOrganizationId: () => undefined,
});

export const SessionProvider = SessionContext.Provider;

export const useSession = () => useContext(SessionContext);
