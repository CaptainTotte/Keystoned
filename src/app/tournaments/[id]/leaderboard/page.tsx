"use client";

import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import Leaderboard from "@/components/Leaderboard";
import type { LeaderboardEntry, TournamentStatus } from "@/types/index";

export default function LeaderboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [tournamentName, setTournamentName] = useState("");
  const [tournamentStatus, setTournamentStatus] =
    useState<TournamentStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const [resultsRes, tournamentRes] = await Promise.all([
      fetch(`/api/tournaments/${id}/results`),
      fetch(`/api/tournaments/${id}`),
    ]);

    if (resultsRes.ok) {
      const data = await resultsRes.json();
      const mapped: LeaderboardEntry[] = data.map(
        (group: { team: LeaderboardEntry["team"]; results: LeaderboardEntry["results"] }) => ({
          team: group.team,
          results: group.results,
          bestResult:
            group.results.length > 0
              ? group.results.reduce(
                  (
                    best: LeaderboardEntry["results"][number],
                    r: LeaderboardEntry["results"][number]
                  ) => {
                    if (r.keystoneLevel > best.keystoneLevel) return r;
                    if (
                      r.keystoneLevel === best.keystoneLevel &&
                      r.completed &&
                      !best.completed
                    )
                      return r;
                    return best;
                  },
                  group.results[0]
                )
              : null,
        })
      );
      setEntries(mapped);
    }

    if (tournamentRes.ok) {
      const t = await tournamentRes.json();
      setTournamentName(t.name);
      setTournamentStatus(t.status);
    }

    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (tournamentStatus !== "ACTIVE") return;

    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [tournamentStatus, fetchData]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-gray-400">Laddar resultattavla...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href={`/tournaments/${id}`}
        className="mb-6 inline-flex items-center gap-1 text-sm text-gray-400 transition hover:text-white"
      >
        &larr; Tillbaka till turnering
      </Link>

      <h1 className="mb-2 text-3xl font-bold text-white">{tournamentName}</h1>
      <div className="mb-8 flex items-center gap-3">
        <h2 className="text-lg text-gray-400">Resultattavla</h2>
        {tournamentStatus === "ACTIVE" && (
          <span className="rounded-full bg-purple-600/20 px-2.5 py-0.5 text-xs font-medium text-purple-400 border border-purple-600/40">
            Live - uppdateras var 30:e sekund
          </span>
        )}
      </div>

      <div className="rounded-lg border border-gray-700 bg-gray-900 p-6">
        <Leaderboard entries={entries} />
      </div>
    </div>
  );
}
