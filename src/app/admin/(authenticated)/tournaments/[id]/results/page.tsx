"use client";

import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import ResultForm from "@/components/ResultForm";
import Leaderboard from "@/components/Leaderboard";
import type {
  KeystoneResultData,
  LeaderboardEntry,
} from "@/types/index";

interface ResultWithTeam extends KeystoneResultData {
  team: { id: string; name: string; orderIndex: number };
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function AdminResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [results, setResults] = useState<ResultWithTeam[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [teams, setTeams] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const [resultsRes, teamsRes] = await Promise.all([
      fetch(`/api/tournaments/${id}/results`),
      fetch(`/api/tournaments/${id}/teams`),
    ]);

    if (resultsRes.ok) {
      const data: {
        team: { id: string; name: string; orderIndex: number };
        results: ResultWithTeam[];
      }[] = await resultsRes.json();

      // Flatten all results
      const allResults: ResultWithTeam[] = [];
      const entries: LeaderboardEntry[] = [];

      for (const group of data) {
        for (const r of group.results) {
          allResults.push({ ...r, team: group.team });
        }

        const best =
          group.results.length > 0
            ? group.results.reduce((best, r) => {
                if (r.keystoneLevel > best.keystoneLevel) return r;
                if (
                  r.keystoneLevel === best.keystoneLevel &&
                  r.completed &&
                  !best.completed
                )
                  return r;
                return best;
              }, group.results[0])
            : null;

        entries.push({
          team: group.team,
          results: group.results,
          bestResult: best,
        });
      }

      setResults(allResults);
      setLeaderboard(entries);
    }

    if (teamsRes.ok) {
      const teamsData = await teamsRes.json();
      setTeams(
        teamsData.map((t: { id: string; name: string }) => ({
          id: t.id,
          name: t.name,
        }))
      );
    }

    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleDeleteResult(resultId: string) {
    setError(null);
    const res = await fetch(
      `/api/tournaments/${id}/results?resultId=${resultId}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      fetchData();
    } else {
      setError("Kunde inte ta bort resultat");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-gray-400">Laddar resultat...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href={`/admin/tournaments/${id}`}
        className="mb-6 inline-flex items-center gap-1 text-sm text-gray-400 transition hover:text-white"
      >
        &larr; Tillbaka till turnering
      </Link>

      <h1 className="mb-8 text-3xl font-bold text-white">Resultathantering</h1>

      {error && (
        <div className="mb-6 rounded-lg border border-red-700 bg-red-900/30 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="mb-8">
        <ResultForm
          teams={teams}
          tournamentId={id}
          onResultAdded={fetchData}
        />
      </div>

      <div className="mb-8">
        <h2 className="mb-4 text-xl font-bold text-white">Alla resultat</h2>
        {results.length === 0 ? (
          <p className="text-gray-400">Inga resultat rapporterade annu.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-700 bg-gray-900">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-700 text-gray-400">
                  <th className="px-4 py-3 font-medium">Lag</th>
                  <th className="px-4 py-3 font-medium">Dungeon</th>
                  <th className="px-4 py-3 font-medium">Niva</th>
                  <th className="px-4 py-3 font-medium">Klarad</th>
                  <th className="px-4 py-3 font-medium">Tid</th>
                  <th className="px-4 py-3 font-medium text-right">Atgard</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-gray-700/50 hover:bg-gray-800/50"
                  >
                    <td className="px-4 py-3 font-medium text-white">
                      {r.team.name}
                    </td>
                    <td className="px-4 py-3 text-gray-300">
                      {r.dungeonName}
                    </td>
                    <td className="px-4 py-3 text-white font-mono">
                      +{r.keystoneLevel}
                    </td>
                    <td className="px-4 py-3">
                      {r.completed ? (
                        <span className="text-green-400">Ja</span>
                      ) : (
                        <span className="text-red-400">Nej</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-gray-300">
                      {r.timeSeconds ? formatTime(r.timeSeconds) : "-"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteResult(r.id)}
                        className="rounded px-2 py-1 text-xs text-red-400 transition hover:bg-red-900/30 hover:text-red-300"
                      >
                        Ta bort
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-4 text-xl font-bold text-white">
          Resultattavla (forhandsvisning)
        </h2>
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-6">
          <Leaderboard entries={leaderboard} />
        </div>
      </div>
    </div>
  );
}
