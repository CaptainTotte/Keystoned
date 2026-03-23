"use client";

import Link from "next/link";
import type { TournamentWithCounts, TournamentStatus } from "@/types/index";

interface TournamentCardProps {
  tournament: TournamentWithCounts;
}

const STATUS_LABELS: Record<TournamentStatus, string> = {
  OPEN: "Öppen",
  FULL: "Full",
  TEAMS_GENERATED: "Lag skapade",
  ACTIVE: "Pågående",
  COMPLETED: "Avslutad",
};

const STATUS_STYLES: Record<TournamentStatus, string> = {
  OPEN: "bg-green-600/20 text-green-400 border-green-600/40",
  FULL: "bg-yellow-600/20 text-yellow-400 border-yellow-600/40",
  TEAMS_GENERATED: "bg-blue-600/20 text-blue-400 border-blue-600/40",
  ACTIVE: "bg-purple-600/20 text-purple-400 border-purple-600/40",
  COMPLETED: "bg-gray-600/20 text-gray-400 border-gray-600/40",
};

function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("sv-SE", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TournamentCard({ tournament }: TournamentCardProps) {
  const totalSpots = tournament.teamCount * tournament.teamSize;
  const filledSpots = tournament._count.signups;

  return (
    <Link href={`/tournaments/${tournament.id}`}>
      <div className="rounded-lg border border-gray-700 bg-gray-800 p-5 transition hover:border-gray-600 hover:bg-gray-750">
        <div className="mb-3 flex items-start justify-between">
          <h3 className="text-lg font-bold text-white">{tournament.name}</h3>
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[tournament.status]}`}
          >
            {STATUS_LABELS[tournament.status]}
          </span>
        </div>

        {tournament.description && (
          <p className="mb-3 line-clamp-2 text-sm text-gray-400">
            {tournament.description}
          </p>
        )}

        <div className="space-y-1 text-sm text-gray-300">
          <div className="flex items-center gap-2">
            <svg
              className="h-4 w-4 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span>{formatDateTime(tournament.startTime)}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg
              className="h-4 w-4 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{tournament.durationMinutes} min</span>
          </div>
          <div className="flex items-center gap-2">
            <svg
              className="h-4 w-4 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span>
              {filledSpots} / {totalSpots} platser
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
