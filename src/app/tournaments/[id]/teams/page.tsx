export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import TeamDisplay from "@/components/TeamDisplay";
import { BLOODLUST_CLASSES } from "@/lib/constants";
import type { WowClass } from "@/lib/constants";

export default async function TeamsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const tournament = await prisma.tournament.findUnique({
    where: { id },
  });

  if (!tournament) {
    notFound();
  }

  const teams = await prisma.team.findMany({
    where: { tournamentId: id },
    include: { members: true },
    orderBy: { orderIndex: "asc" },
  });

  const teamsWithMeta = teams.map((team) => {
    const ratings = team.members.map((m) => m.rating);
    const averageRating =
      ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    const hasBloodlust = team.members.some((m) =>
      BLOODLUST_CLASSES.includes(m.className as WowClass)
    );

    return {
      id: team.id,
      name: team.name,
      orderIndex: team.orderIndex,
      averageRating,
      hasBloodlust,
      members: team.members.map((m) => ({
        id: m.id,
        characterName: m.characterName,
        realm: m.realm,
        region: m.region,
        className: m.className,
        specName: m.specName,
        role: m.role,
        rating: m.rating,
        profileUrl: m.profileUrl,
        thumbnailUrl: m.thumbnailUrl,
        teamId: m.teamId,
        createdAt: m.createdAt.toISOString(),
      })),
    };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href={`/tournaments/${id}`}
        className="mb-6 inline-flex items-center gap-1 text-sm text-gray-400 transition hover:text-white"
      >
        &larr; Tillbaka till turnering
      </Link>

      <h1 className="mb-2 text-3xl font-bold text-white">{tournament.name}</h1>
      <h2 className="mb-8 text-lg text-gray-400">Lagindelning</h2>

      <TeamDisplay teams={teamsWithMeta} />
    </div>
  );
}
