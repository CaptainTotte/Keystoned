"use client";

import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import SignupList from "@/components/SignupList";
import type {
  TournamentWithCounts,
  SignupData,
  TournamentStatus,
} from "@/types/index";

const STATUS_LABELS: Record<TournamentStatus, string> = {
  OPEN: "Oppen",
  FULL: "Full",
  TEAMS_GENERATED: "Lag skapade",
  ACTIVE: "Pagaende",
  COMPLETED: "Avslutad",
};

const STATUS_STYLES: Record<TournamentStatus, string> = {
  OPEN: "bg-green-600/20 text-green-400 border-green-600/40",
  FULL: "bg-yellow-600/20 text-yellow-400 border-yellow-600/40",
  TEAMS_GENERATED: "bg-blue-600/20 text-blue-400 border-blue-600/40",
  ACTIVE: "bg-purple-600/20 text-purple-400 border-purple-600/40",
  COMPLETED: "bg-gray-600/20 text-gray-400 border-gray-600/40",
};

export default function ManageTournamentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [tournament, setTournament] = useState<TournamentWithCounts | null>(
    null
  );
  const [signups, setSignups] = useState<SignupData[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const [tRes, sRes] = await Promise.all([
      fetch(`/api/tournaments/${id}`),
      fetch(`/api/tournaments/${id}/signups`),
    ]);

    if (tRes.ok) {
      setTournament(await tRes.json());
    }
    if (sRes.ok) {
      setSignups(await sRes.json());
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleRemoveSignup(signupId: string) {
    const res = await fetch(
      `/api/tournaments/${id}/signups?signupId=${signupId}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      fetchData();
    }
  }

  async function handleGenerateTeams() {
    setActionLoading("generate");
    setError(null);
    try {
      const res = await fetch(`/api/tournaments/${id}/teams`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Kunde inte generera lag");
      }
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nagot gick fel");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleUpdateStatus(status: TournamentStatus) {
    setActionLoading(status);
    setError(null);
    try {
      const res = await fetch(`/api/tournaments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        throw new Error("Kunde inte uppdatera status");
      }
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nagot gick fel");
    } finally {
      setActionLoading(null);
    }
  }

  if (loading || !tournament) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-gray-400">Laddar turnering...</p>
      </div>
    );
  }

  const totalSpots = tournament.teamCount * tournament.teamSize;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/admin"
        className="mb-6 inline-flex items-center gap-1 text-sm text-gray-400 transition hover:text-white"
      >
        &larr; Tillbaka till dashboard
      </Link>

      <div className="mb-8 rounded-lg border border-gray-700 bg-gray-900 p-6">
        <div className="mb-4 flex items-start justify-between">
          <h1 className="text-2xl font-bold text-white">{tournament.name}</h1>
          <span
            className={`inline-block rounded-full border px-3 py-1 text-xs font-medium ${STATUS_STYLES[tournament.status]}`}
          >
            {STATUS_LABELS[tournament.status]}
          </span>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-700 bg-red-900/30 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {(tournament.status === "OPEN" || tournament.status === "FULL") && (
            <button
              onClick={handleGenerateTeams}
              disabled={actionLoading !== null}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading === "generate"
                ? "Genererar..."
                : "Generera lag"}
            </button>
          )}

          {tournament.status === "TEAMS_GENERATED" && (
            <button
              onClick={() => handleUpdateStatus("ACTIVE")}
              disabled={actionLoading !== null}
              className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading === "ACTIVE" ? "Startar..." : "Starta turnering"}
            </button>
          )}

          {tournament.status === "ACTIVE" && (
            <button
              onClick={() => handleUpdateStatus("COMPLETED")}
              disabled={actionLoading !== null}
              className="rounded-lg bg-gray-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading === "COMPLETED" ? "Avslutar..." : "Avsluta"}
            </button>
          )}

          {(tournament.status === "TEAMS_GENERATED" ||
            tournament.status === "ACTIVE" ||
            tournament.status === "COMPLETED") && (
            <>
              <Link
                href={`/admin/tournaments/${id}/teams`}
                className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-600"
              >
                Lag
              </Link>
              <Link
                href={`/admin/tournaments/${id}/results`}
                className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-600"
              >
                Resultat
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-gray-700 bg-gray-900 p-6">
        <SignupList
          signups={signups}
          totalSpots={totalSpots}
          isAdmin
          onRemove={handleRemoveSignup}
        />
      </div>
    </div>
  );
}
