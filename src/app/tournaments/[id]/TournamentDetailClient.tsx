"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import type { TournamentWithCounts, SignupData, TournamentStatus } from "@/types/index";
import SignupList from "@/components/SignupList";
import SignupForm from "@/components/SignupForm";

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

function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("sv-SE", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface TournamentDetailClientProps {
  tournament: TournamentWithCounts;
  initialSignups: SignupData[];
}

export default function TournamentDetailClient({
  tournament,
  initialSignups,
}: TournamentDetailClientProps) {
  const [signups, setSignups] = useState<SignupData[]>(initialSignups);

  const totalSpots = tournament.teamCount * tournament.teamSize;

  const refreshSignups = useCallback(async () => {
    const res = await fetch(`/api/tournaments/${tournament.id}/signups`);
    if (res.ok) {
      const data = await res.json();
      setSignups(data);
    }
  }, [tournament.id]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/tournaments"
        className="mb-6 inline-flex items-center gap-1 text-sm text-gray-400 transition hover:text-white"
      >
        &larr; Tillbaka till turneringar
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

        {tournament.description && (
          <p className="mb-4 text-gray-300">{tournament.description}</p>
        )}

        <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <span className="block text-gray-400">Starttid</span>
            <span className="font-medium text-white">
              {formatDateTime(tournament.startTime)}
            </span>
          </div>
          <div>
            <span className="block text-gray-400">Langd</span>
            <span className="font-medium text-white">
              {tournament.durationMinutes} min
            </span>
          </div>
          <div>
            <span className="block text-gray-400">Lag</span>
            <span className="font-medium text-white">
              {tournament.teamCount} st
            </span>
          </div>
          <div>
            <span className="block text-gray-400">Platser</span>
            <span className="font-medium text-white">
              {signups.length} / {totalSpots}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          {(tournament.status === "TEAMS_GENERATED" ||
            tournament.status === "ACTIVE" ||
            tournament.status === "COMPLETED") && (
            <Link
              href={`/tournaments/${tournament.id}/teams`}
              className="inline-block rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-600"
            >
              Se lag
            </Link>
          )}
          {(tournament.status === "ACTIVE" ||
            tournament.status === "COMPLETED") && (
            <Link
              href={`/tournaments/${tournament.id}/leaderboard`}
              className="inline-block rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-600"
            >
              Resultattavla
            </Link>
          )}
        </div>
      </div>

      <div className="mb-8 rounded-lg border border-gray-700 bg-gray-900 p-6">
        <SignupList signups={signups} totalSpots={totalSpots} />
      </div>

      {tournament.status === "OPEN" && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-6">
          <h2 className="mb-4 text-lg font-bold text-white">Anmal dig</h2>
          <SignupForm
            tournamentId={tournament.id}
            onSignupComplete={refreshSignups}
          />
        </div>
      )}
    </div>
  );
}
