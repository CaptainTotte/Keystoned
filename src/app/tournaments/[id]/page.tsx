export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import TournamentDetailClient from "./TournamentDetailClient";

export default async function TournamentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const tournament = await prisma.tournament.findUnique({
    where: { id },
    include: {
      _count: { select: { signups: true } },
    },
  });

  if (!tournament) {
    notFound();
  }

  const signups = await prisma.signup.findMany({
    where: { tournamentId: id },
    orderBy: { createdAt: "asc" },
  });

  return (
    <TournamentDetailClient
      tournament={{
        ...tournament,
        startTime: tournament.startTime.toISOString(),
        createdAt: tournament.createdAt.toISOString(),
        updatedAt: tournament.updatedAt.toISOString(),
      }}
      initialSignups={signups.map((s) => ({
        ...s,
        createdAt: s.createdAt.toISOString(),
      }))}
    />
  );
}
