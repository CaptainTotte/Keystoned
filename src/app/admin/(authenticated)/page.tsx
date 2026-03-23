export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import type { TournamentStatus } from "@/types/index";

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

export default async function AdminDashboardPage() {
  const tournaments = await prisma.tournament.findMany({
    orderBy: { startTime: "desc" },
    include: {
      _count: {
        select: { signups: true },
      },
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Turneringar</h1>
        <Link
          href="/admin/tournaments/new"
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
        >
          Skapa ny turnering
        </Link>
      </div>

      {tournaments.length === 0 ? (
        <p className="text-gray-400">Inga turneringar skapade annu.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-700 text-gray-400">
                <th className="px-4 py-3 font-medium">Namn</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Anmalda</th>
                <th className="px-4 py-3 font-medium">Starttid</th>
                <th className="px-4 py-3 font-medium text-right">Atgard</th>
              </tr>
            </thead>
            <tbody>
              {tournaments.map((t) => {
                const totalSpots = t.teamCount * t.teamSize;
                return (
                  <tr
                    key={t.id}
                    className="border-b border-gray-700/50 hover:bg-gray-800/50"
                  >
                    <td className="px-4 py-3 font-medium text-white">
                      {t.name}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[t.status]}`}
                      >
                        {STATUS_LABELS[t.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-300">
                      {t._count.signups} / {totalSpots}
                    </td>
                    <td className="px-4 py-3 text-gray-300">
                      {t.startTime.toLocaleDateString("sv-SE", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/tournaments/${t.id}`}
                        className="text-sm font-medium text-indigo-400 transition hover:text-indigo-300"
                      >
                        Hantera
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
