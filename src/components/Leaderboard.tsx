"use client";

import type { LeaderboardEntry } from "@/types/index";

interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function sortEntries(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    const aResult = a.bestResult;
    const bResult = b.bestResult;

    // Teams without results go last
    if (!aResult && !bResult) return 0;
    if (!aResult) return 1;
    if (!bResult) return -1;

    // Completed keys rank above non-completed
    if (aResult.completed && !bResult.completed) return -1;
    if (!aResult.completed && bResult.completed) return 1;

    // Higher keystone level first
    if (aResult.keystoneLevel !== bResult.keystoneLevel) {
      return bResult.keystoneLevel - aResult.keystoneLevel;
    }

    // Faster time as tiebreaker (lower is better)
    const aTime = aResult.timeSeconds ?? Infinity;
    const bTime = bResult.timeSeconds ?? Infinity;
    return aTime - bTime;
  });
}

const TROPHY_COLORS = ["text-yellow-400", "text-gray-300", "text-amber-600"];

export default function Leaderboard({ entries }: LeaderboardProps) {
  const sorted = sortEntries(entries);

  if (sorted.length === 0) {
    return <p className="text-gray-400">Inga resultat rapporterade ännu.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-700 text-gray-400">
            <th className="px-3 py-2 font-medium">Rank</th>
            <th className="px-3 py-2 font-medium">Lagnamn</th>
            <th className="px-3 py-2 font-medium">Bästa nyckelsten</th>
            <th className="px-3 py-2 font-medium">Klarad</th>
            <th className="px-3 py-2 font-medium">Tid</th>
            <th className="px-3 py-2 font-medium text-right">Antal runs</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((entry, index) => {
            const rank = index + 1;
            const isTop3 = rank <= 3;
            const best = entry.bestResult;

            return (
              <tr
                key={entry.team.id}
                className={`border-b border-gray-700/50 ${
                  isTop3 ? "bg-gray-700/20" : "hover:bg-gray-700/30"
                }`}
              >
                <td className="px-3 py-2">
                  <span className="flex items-center gap-1.5">
                    {isTop3 && (
                      <svg
                        className={`h-4 w-4 ${TROPHY_COLORS[rank - 1]}`}
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                    )}
                    <span
                      className={`font-bold ${
                        isTop3 ? TROPHY_COLORS[rank - 1] : "text-gray-400"
                      }`}
                    >
                      #{rank}
                    </span>
                  </span>
                </td>
                <td className="px-3 py-2 font-medium text-white">
                  {entry.team.name}
                </td>
                <td className="px-3 py-2 text-gray-300">
                  {best ? (
                    <span>
                      {best.dungeonName}{" "}
                      <span className="font-bold text-white">
                        +{best.keystoneLevel}
                      </span>
                    </span>
                  ) : (
                    <span className="text-gray-500">-</span>
                  )}
                </td>
                <td className="px-3 py-2">
                  {best ? (
                    best.completed ? (
                      <span className="text-green-400">Ja</span>
                    ) : (
                      <span className="text-red-400">Nej</span>
                    )
                  ) : (
                    <span className="text-gray-500">-</span>
                  )}
                </td>
                <td className="px-3 py-2 font-mono text-gray-300">
                  {best?.timeSeconds ? formatTime(best.timeSeconds) : "-"}
                </td>
                <td className="px-3 py-2 text-right text-gray-300">
                  {entry.results.length}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
