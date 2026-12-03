"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2, UserPlus, UserMinus, Users } from "lucide-react";
import { useSession } from "@/features/auth/session-context";
import { useAutoClearMessage } from "@/lib/use-auto-clear-message";
import {
  getOrganizationMembers,
  type OrganizationMemberItem,
} from "@/features/members/member.service";
import {
  addMemberToTeam,
  createOrganizationTeam,
  deleteOrganizationTeam,
  getOrganizationTeams,
  removeMemberFromTeam,
  type TeamItem,
} from "../team.service";

interface TeamsManagementPanelProps {
  onTeamsChanged?: () => void;
  canDeleteTeams?: boolean;
}

export default function TeamsManagementPanel({
  onTeamsChanged,
  canDeleteTeams = true,
}: TeamsManagementPanelProps) {
  const { activeOrganizationId } = useSession();

  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [orgMembers, setOrgMembers] = useState<OrganizationMemberItem[]>([]);
  const [teamName, setTeamName] = useState("");
  const [teamDescription, setTeamDescription] = useState("");
  const [selectedMemberByTeam, setSelectedMemberByTeam] = useState<
    Record<string, string>
  >({});

  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const clearError = useCallback(() => setError(""), []);
  const clearMessage = useCallback(() => setMessage(""), []);
  useAutoClearMessage(error, clearError, 2000);
  useAutoClearMessage(message, clearMessage, 2000);

  const fetchData = useCallback(async () => {
    if (!activeOrganizationId) {
      return { teams: [] as TeamItem[], members: [] as OrganizationMemberItem[] };
    }

    const [teamsRes, membersRes] = await Promise.all([
      getOrganizationTeams(activeOrganizationId, { limit: 50 }),
      getOrganizationMembers(activeOrganizationId, {
        status: "ACTIVE",
        limit: 100,
      }),
    ]);

    return {
      teams: (teamsRes.data || []) as TeamItem[],
      members: (membersRes.data || []) as OrganizationMemberItem[],
    };
  }, [activeOrganizationId]);

  useEffect(() => {
    if (!activeOrganizationId) return;
    let active = true;

    fetchData()
      .then((res) => {
        if (!active) return;
        setTeams(res.teams);
        setOrgMembers(res.members);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load teams"
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeOrganizationId, fetchData]);

  const reload = async () => {
    const res = await fetchData();
    setTeams(res.teams);
    setOrgMembers(res.members);
    onTeamsChanged?.();
  };

  const handleCreateTeam = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeOrganizationId) return;

    if (teamName.trim().length < 2) {
      setError("Team name must be at least 2 characters.");
      return;
    }

    try {
      setIsCreating(true);
      setError("");
      setMessage("");
      await createOrganizationTeam(activeOrganizationId, {
        name: teamName.trim(),
        description: teamDescription.trim() || undefined,
      });
      setTeamName("");
      setTeamDescription("");
      setMessage("Team created successfully.");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create team");
    } finally {
      setIsCreating(false);
    }
  };

  const handleAddMember = async (teamId: string) => {
    if (!activeOrganizationId) return;
    const membershipId = selectedMemberByTeam[teamId];
    if (!membershipId) {
      setError("Please select a member to add.");
      return;
    }

    try {
      setBusyKey(`add-${teamId}`);
      setError("");
      setMessage("");
      await addMemberToTeam(activeOrganizationId, teamId, membershipId);
      setSelectedMemberByTeam((prev) => ({ ...prev, [teamId]: "" }));
      setMessage("Member added to team.");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to add member to team"
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveMember = async (teamId: string, membershipId: string) => {
    if (!activeOrganizationId) return;
    try {
      setBusyKey(`rem-${teamId}-${membershipId}`);
      setError("");
      setMessage("");
      await removeMemberFromTeam(activeOrganizationId, teamId, membershipId);
      setMessage("Member removed from team.");
      await reload();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to remove member from team"
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    if (!activeOrganizationId) return;
    try {
      setBusyKey(`del-${teamId}`);
      setError("");
      setMessage("");
      await deleteOrganizationTeam(activeOrganizationId, teamId);
      setMessage("Team deleted.");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete team");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <section
      id="teams"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h3 className="text-lg font-bold text-slate-900">Teams Management</h3>
        <p className="mt-1 text-sm text-slate-500">
          Create functional teams and assign active organization members.
        </p>
      </div>

      <form
        onSubmit={handleCreateTeam}
        className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3"
      >
        <input
          type="text"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          placeholder="Team name (e.g. Engineering)"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
          required
        />

        <input
          type="text"
          value={teamDescription}
          onChange={(e) => setTeamDescription(e.target.value)}
          placeholder="Description (optional)"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
        />

        <button
          type="submit"
          disabled={isCreating}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          <Plus size={16} />
          {isCreating ? "Creating..." : "Create Team"}
        </button>
      </form>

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

      <div className="mt-6 space-y-4">
        {isLoading ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Loading teams...
          </p>
        ) : teams.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-8 text-center">
            <Users size={30} className="text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-600">
              No teams created yet
            </p>
            <p className="text-xs text-slate-400">
              Use the form above to create your first team.
            </p>
          </div>
        ) : (
          teams.map((team) => {
            const existingIds = new Set(
              team.members.map((tm) => tm.membershipId)
            );
            const availableMembers = orgMembers.filter(
              (m) => !existingIds.has(m.id)
            );

            return (
              <div
                key={team.id}
                className="rounded-xl border border-slate-200 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h4 className="text-base font-bold text-slate-900">
                      {team.name}
                    </h4>
                    {team.description && (
                      <p className="mt-0.5 text-sm text-slate-500">
                        {team.description}
                      </p>
                    )}
                  </div>

                  {canDeleteTeams && (
                    <button
                      type="button"
                      disabled={busyKey === `del-${team.id}`}
                      onClick={() => handleDeleteTeam(team.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      <Trash2 size={13} />
                      Delete Team
                    </button>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Select member for ${team.name}`}
                    value={selectedMemberByTeam[team.id] ?? ""}
                    onChange={(e) =>
                      setSelectedMemberByTeam((prev) => ({
                        ...prev,
                        [team.id]: e.target.value,
                      }))
                    }
                    className="min-w-56 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-blue-500"
                  >
                    <option value="">
                      {availableMembers.length > 0
                        ? "Select member to add..."
                        : "All active members added"}
                    </option>
                    {availableMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.role.replaceAll("_", " ")})
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={
                      availableMembers.length === 0 ||
                      busyKey === `add-${team.id}`
                    }
                    onClick={() => handleAddMember(team.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                  >
                    <UserPlus size={13} />
                    Add Member
                  </button>
                </div>

                <div className="mt-4">
                  {team.members.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No members in this team yet.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {team.members.map((tm) => (
                        <div
                          key={tm.id}
                          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs"
                        >
                          <span className="font-medium text-slate-800">
                            {tm.user.name}
                          </span>
                          <span className="text-slate-400">
                            ({tm.role.replaceAll("_", " ")})
                          </span>
                          <button
                            type="button"
                            disabled={
                              busyKey === `rem-${team.id}-${tm.membershipId}`
                            }
                            onClick={() =>
                              handleRemoveMember(team.id, tm.membershipId)
                            }
                            aria-label={`Remove ${tm.user.name} from ${team.name}`}
                            className="text-slate-400 hover:text-red-600 disabled:opacity-50"
                          >
                            <UserMinus size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
