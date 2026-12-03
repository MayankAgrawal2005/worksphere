"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { useSession } from "@/features/auth/session-context";
import { useAutoClearMessage } from "@/lib/use-auto-clear-message";
import {
  getOrganizationMembers,
  updateMemberRole,
  updateMemberStatus,
  removeOrganizationMember,
  type OrganizationMemberItem,
  type OrganizationRoleType,
} from "../member.service";

interface MembersManagementPanelProps {
  onMembersChanged?: () => void;
}

export default function MembersManagementPanel({
  onMembersChanged,
}: MembersManagementPanelProps) {
  const { activeOrganizationId, user } = useSession();

  const [members, setMembers] = useState<OrganizationMemberItem[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<OrganizationRoleType | "">("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const clearError = useCallback(() => setError(""), []);
  const clearMessage = useCallback(() => setMessage(""), []);
  useAutoClearMessage(error, clearError, 2000);
  useAutoClearMessage(message, clearMessage, 2000);

  const visibleMembers = members.filter((member) => member.userId !== user?.id);

  const fetchMembers = useCallback(async () => {
    if (!activeOrganizationId) return [];
    const res = await getOrganizationMembers(activeOrganizationId, {
      search: search.trim() || undefined,
      role: roleFilter,
      limit: 50,
    });
    return (res.data || []) as OrganizationMemberItem[];
  }, [activeOrganizationId, search, roleFilter]);

  useEffect(() => {
    if (!activeOrganizationId) return;
    let active = true;

    fetchMembers()
      .then((list) => {
        if (!active) return;
        setMembers(list);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load members"
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeOrganizationId, fetchMembers]);

  const reload = async () => {
    const list = await fetchMembers();
    setMembers(list);
    onMembersChanged?.();
  };

  const handleRoleChange = async (
    membershipId: string,
    role: OrganizationRoleType
  ) => {
    if (!activeOrganizationId) return;
    try {
      setBusyId(membershipId);
      setError("");
      setMessage("");
      await updateMemberRole(activeOrganizationId, membershipId, role);
      setMessage("Member role updated.");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update member role"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusToggle = async (member: OrganizationMemberItem) => {
    if (!activeOrganizationId) return;
    const nextStatus = member.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      setBusyId(member.id);
      setError("");
      setMessage("");
      await updateMemberStatus(activeOrganizationId, member.id, nextStatus);
      setMessage(
        `Member ${nextStatus === "SUSPENDED" ? "suspended" : "reactivated"}.`
      );
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update member status"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (member: OrganizationMemberItem) => {
    if (!activeOrganizationId) return;
    try {
      setBusyId(member.id);
      setError("");
      setMessage("");
      await removeOrganizationMember(activeOrganizationId, member.id);
      setMessage("Member removed from organization.");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to remove member"
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section
      id="members"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Organization Members
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Manage roles, access status, and membership across your workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value as OrganizationRoleType | "")
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
          >
            <option value="">All Roles</option>
            <option value="ORG_OWNER">Owner</option>
            <option value="PROJECT_MANAGER">Project Manager</option>
            <option value="MEMBER">Member</option>
            <option value="AUDITOR">Auditor</option>
          </select>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          {message}
        </p>
      )}

      <div className="mt-5 overflow-x-auto">
        {isLoading ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Loading members...
          </p>
        ) : visibleMembers.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No other organization members found.
          </p>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Member</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Joined</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleMembers.map((member) => {
                const isBusy = busyId === member.id;
                return (
                  <tr key={member.id}>
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-slate-900">
                        {member.name}
                      </p>
                      <p className="text-xs text-slate-500">{member.email}</p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <select
                        aria-label={`Role for ${member.name}`}
                        value={member.role}
                        disabled={isBusy}
                        onChange={(e) =>
                          handleRoleChange(
                            member.id,
                            e.target.value as OrganizationRoleType
                          )
                        }
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-blue-500 disabled:opacity-50"
                      >
                        <option value="ORG_OWNER">Org Owner</option>
                        <option value="PROJECT_MANAGER">Project Manager</option>
                        <option value="MEMBER">Member</option>
                        <option value="AUDITOR">Auditor</option>
                      </select>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          member.status === "ACTIVE"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {member.status}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-slate-500">
                      {new Date(member.joinedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleStatusToggle(member)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                        >
                          {member.status === "ACTIVE"
                            ? "Suspend"
                            : "Reactivate"}
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRemove(member)}
                          aria-label={`Remove ${member.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 size={13} />
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
