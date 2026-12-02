
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { getCurrentUser } from "@/features/auth/auth.service";
import { createInvitation } from "../invitation.service";

type InvitationRole = "PROJECT_MANAGER" | "MEMBER" | "AUDITOR";

interface OrganizationMembership {
  organizationId: string;
  organizationName: string;
  role: string;
}

export default function InviteMemberForm() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InvitationRole>("MEMBER");
  const [organizationId, setOrganizationId] = useState("");

  const [organizations, setOrganizations] = useState<
    OrganizationMembership[]
  >([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch organizations where the logged-in user is an Owner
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

        // Select the first available organization by default
        if (ownerOrganizations.length > 0) {
          setOrganizationId(
            ownerOrganizations[0].organizationId
          );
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
  }, []);

  // Handle invitation form submission
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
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
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to send invitation"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show loading state while fetching organizations
  if (isLoading) {
    return (
      <p className="text-sm text-slate-500">
        Loading organizations...
      </p>
    );
  }

  // Handle users who don't have an Owner membership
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
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <h3 className="text-lg font-bold text-slate-900">
        Invite Organization Members
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        Invite project managers, members and auditors to your organization.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">

        {/* Organization Selection */}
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
            onChange={(event) =>
              setOrganizationId(event.target.value)
            }
            className="w-full text-black rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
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

        {/* Email Input */}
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
            className="w-full text-black rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
            required
          />
        </div>

        {/* Role Selection */}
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
            className="w-full text-black rounded-lg border  border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="PROJECT_MANAGER">
              Project Manager
            </option>

            <option value="MEMBER">
              Member
            </option>

            <option value="AUDITOR">
              Auditor
            </option>
          </select>
        </div>

        {/* Error Message */}
        {error && (
          <p className="text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Success Message */}
        {message && (
          <p className="text-sm text-green-600">
            {message}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? "Sending Invitation..."
            : "Send Invitation"}
        </button>

      </form>
    </section>
  );
}
