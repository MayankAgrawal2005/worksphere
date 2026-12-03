"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

import { getCurrentUser } from "@/features/auth/auth.service";
import { useAutoClearMessage } from "@/lib/use-auto-clear-message";
import {
  createInvitation,
  getOrganizationInvitations,
  revokeOrganizationInvitation,
} from "../invitation.service";

type InvitationRole = "PROJECT_MANAGER" | "MEMBER" | "AUDITOR";

interface OrganizationMembership {
  organizationId: string;
  organizationName: string;
  role: string;
}

interface InvitationRecord {
  id: string;
  email: string;
  role: string;
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";
  expiresAt: string;
  createdAt: string;
}

export default function InviteMemberForm() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InvitationRole>("MEMBER");
  const [organizationId, setOrganizationId] = useState("");

  const [organizations, setOrganizations] = useState<
    OrganizationMembership[]
  >([]);
  const [invitations, setInvitations] = useState<InvitationRecord[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const clearError = useCallback(() => setError(""), []);
  const clearMessage = useCallback(() => setMessage(""), []);
  useAutoClearMessage(error, clearError, 2000);
  useAutoClearMessage(message, clearMessage, 2000);

  const loadInvitations = useCallback(async (orgId: string) => {
    if (!orgId) return;
    try {
      const res = await getOrganizationInvitations(orgId);
      setInvitations(res.data || []);
    } catch (err) {
      console.error("Failed to fetch invitations:", err);
    }
  }, []);

  useEffect(() => {
    const fetchOrganizations = async () => {
      try {
        const result = await getCurrentUser();

        const ownerOrganizations: OrganizationMembership[] =
          result.data.memberships.filter(
            (membership: OrganizationMembership) =>
              membership.role === "ORG_OWNER"
          );

        setOrganizations(ownerOrganizations);

        if (ownerOrganizations.length > 0) {
          const defaultOrgId = ownerOrganizations[0].organizationId;
          setOrganizationId(defaultOrgId);
          await loadInvitations(defaultOrgId);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load organizations"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrganizations();
  }, [loadInvitations]);

  const handleOrganizationChange = async (nextOrgId: string) => {
    setOrganizationId(nextOrgId);
    await loadInvitations(nextOrgId);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!organizationId) {
      setError("Please select an organization");
      return;
    }

    try {
      setIsSubmitting(true);

      await createInvitation({
        email: email.trim(),
        role,
        organizationId,
      });

      setMessage("Invitation sent successfully!");
      setEmail("");
      await loadInvitations(organizationId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send invitation"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevoke = async (invitationId: string) => {
    if (!organizationId) return;
    try {
      setRevokingId(invitationId);
      setError("");
      await revokeOrganizationInvitation(organizationId, invitationId);
      await loadInvitations(organizationId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to revoke invitation"
      );
    } finally {
      setRevokingId(null);
    }
  };

  if (isLoading) {
    return (
      <p className="text-sm text-slate-500">Loading organizations...</p>
    );
  }

  if (organizations.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="text-lg font-bold text-slate-900">
          Invite Organization Members
        </h3>

        <p className="mt-3 text-sm text-slate-500">
          No organization is available for inviting members.
        </p>
      </section>
    );
  }

  return (
    <div id="invitations" className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="text-lg font-bold text-slate-900">
          Invite Organization Members
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Invite project managers, members and auditors to your organization.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="organization"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Organization
            </label>

            <select
              id="organization"
              value={organizationId}
              onChange={(event) => handleOrganizationChange(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-black outline-none focus:border-blue-500"
              required
            >
              {organizations.map((organization) => (
                <option
                  key={organization.organizationId}
                  value={organization.organizationId}
                >
                  {organization.organizationName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter member's email"
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-black outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="role"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Organization Role
            </label>

            <select
              id="role"
              value={role}
              onChange={(event) =>
                setRole(event.target.value as InvitationRole)
              }
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-black outline-none focus:border-blue-500"
            >
              <option value="PROJECT_MANAGER">Project Manager</option>
              <option value="MEMBER">Member</option>
              <option value="AUDITOR">Auditor</option>
            </select>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          {message && <p className="text-sm text-green-600">{message}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Sending Invitation..." : "Send Invitation"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="text-lg font-bold text-slate-900">
          Sent Invitations
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Track invitation status and revoke pending invites.
        </p>

        <div className="mt-4 overflow-x-auto">
          {invitations.length === 0 ? (
            <p className="py-4 text-sm text-slate-500">
              No invitations sent for this organization yet.
            </p>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Expires</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invitations.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {inv.email}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {inv.role.replaceAll("_", " ")}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          inv.status === "PENDING"
                            ? "bg-amber-50 text-amber-700"
                            : inv.status === "ACCEPTED"
                              ? "bg-green-50 text-green-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-500">
                      {new Date(inv.expiresAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-right">
                      {inv.status === "PENDING" ? (
                        <button
                          type="button"
                          disabled={revokingId === inv.id}
                          onClick={() => handleRevoke(inv.id)}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          {revokingId === inv.id ? "Revoking..." : "Revoke"}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
