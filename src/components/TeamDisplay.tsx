"use client";

import type { TeamWithMembers } from "@/types/index";
import { CLASS_COLORS } from "@/lib/constants";
import type { WowClass } from "@/lib/constants";

interface TeamDisplayProps {
  teams: TeamWithMembers[];
}

const ROLE_BADGE_STYLES: Record<string, string> = {
  TANK: "bg-blue-600/20 text-blue-400 border-blue-600/40",
  HEALER: "bg-green-600/20 text-green-400 border-green-600/40",
  DPS: "bg-red-600/20 text-red-400 border-red-600/40",
};

const ROLE_LABELS: Record<string, string> = {
  TANK: "Tank",
  HEALER: "Healer",
  DPS: "DPS",
};

export default function TeamDisplay({ teams }: TeamDisplayProps) {
  if (teams.length === 0) {
    return <p className="text-gray-400">Inga lag har genererats ännu.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {teams.map((team) => (
        <div
          key={team.id}
          className="rounded-lg border border-gray-700 bg-gray-800 p-5"
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">{team.name}</h3>
            <div className="flex items-center gap-2">
              <span
                title={
                  team.hasBloodlust
                    ? "Har Bloodlust"
                    : "Saknar Bloodlust"
                }
                className="text-lg"
              >
                {team.hasBloodlust ? (
                  <svg
                    className="h-5 w-5 text-green-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  <svg
                    className="h-5 w-5 text-red-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                )}
              </span>
              <span className="text-xs text-gray-400">BL</span>
            </div>
          </div>

          <div className="mb-3 text-sm text-gray-400">
            Snitt-rating:{" "}
            <span className="font-bold text-white">
              {Math.round(team.averageRating)}
            </span>
          </div>

          <ul className="space-y-2">
            {team.members.map((member) => {
              const classColor =
                CLASS_COLORS[member.className as WowClass] ?? "#FFFFFF";
              const badgeStyle =
                ROLE_BADGE_STYLES[member.role] ?? ROLE_BADGE_STYLES.DPS;

              return (
                <li
                  key={member.id}
                  className="flex items-center justify-between rounded bg-gray-700/40 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${badgeStyle}`}
                    >
                      {ROLE_LABELS[member.role] ?? member.role}
                    </span>
                    <span
                      style={{ color: classColor }}
                      className="font-medium"
                    >
                      {member.characterName}
                    </span>
                  </div>
                  <span className="font-mono text-sm text-gray-300">
                    {member.rating}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
