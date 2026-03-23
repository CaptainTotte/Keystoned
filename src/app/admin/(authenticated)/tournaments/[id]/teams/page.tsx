"use client";

import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import TeamDisplay from "@/components/TeamDisplay";
import type { TeamWithMembers } from "@/types/index";

export default function AdminTeamsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [teams, setTeams] = useState<TeamWithMembers[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTeams = useCallback(async () => {
    const res = await fetch(`/api/tournaments/${id}/teams`);
    if (res.ok) {
      const data = await res.json();
      const mapped: TeamWithMembers[] = data.map(
        (team: TeamWithMembers & { members: TeamWithMembers["members"] }) => {
          const ratings = team.members.map(
            (m: TeamWithMembers["members"][number]) => m.rating
          );
          const averageRating =
            ratings.length > 0
              ? ratings.reduce((a: number, b: number) => a + b, 0) /
                ratings.length
              : 0;

          return {
            ...team,
            averageRating,
            hasBloodlust: team.hasBloodlust ?? false,
          };
        }
      );
      setTeams(mapped);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  async function handleRegenerate() {
    setActionLoading(true);
    setError(null);

    try {
      // Delete existing teams
      const deleteRes = await fetch(`/api/tournaments/${id}/teams`, {
        method: "DELETE",
      });
      if (!deleteRes.ok) {
        throw new Error("Kunde inte ta bort lag");
      }

      // Generate new teams
      const postRes = await fetch(`/api/tournaments/${id}/teams`, {
        method: "POST",
      });
      if (!postRes.ok) {
        const data = await postRes.json().catch(() => null);
        throw new Error(data?.error || "Kunde inte regenerera lag");
      }

      fetchTeams();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nagot gick fel");
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-gray-400">Laddar lag...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href={`/admin/tournaments/${id}`}
        className="mb-6 inline-flex items-center gap-1 text-sm text-gray-400 transition hover:text-white"
      >
        &larr; Tillbaka till turnering
      </Link>

      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Lag</h1>
        <button
          onClick={handleRegenerate}
          disabled={actionLoading}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {actionLoading ? "Regenererar..." : "Regenerera lag"}
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-700 bg-red-900/30 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <TeamDisplay teams={teams} />
    </div>
  );
}
