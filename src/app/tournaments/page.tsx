export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import TournamentCard from "@/components/TournamentCard";

export default async function TournamentsPage() {
  const tournaments = await prisma.tournament.findMany({
    where: {
      status: {
        in: ["OPEN", "FULL", "TEAMS_GENERATED", "ACTIVE"],
      },
    },
    orderBy: { startTime: "desc" },
    include: {
      _count: {
        select: { signups: true },
      },
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold text-white">Turneringar</h1>

      {tournaments.length === 0 ? (
        <p className="text-gray-400">Inga turneringar tillgängliga just nu.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((tournament) => (
            <TournamentCard
              key={tournament.id}
              tournament={{
                ...tournament,
                startTime: tournament.startTime.toISOString(),
                createdAt: tournament.createdAt.toISOString(),
                updatedAt: tournament.updatedAt.toISOString(),
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
