import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { generateTeams } from "@/lib/team-generator";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const teams = await prisma.team.findMany({
    where: { tournamentId: id },
    include: { members: true },
    orderBy: { orderIndex: "asc" },
  });

  return NextResponse.json(teams);
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const tournament = await prisma.tournament.findUnique({
    where: { id },
    include: { signups: true },
  });

  if (!tournament) {
    return NextResponse.json(
      { error: "Tournament not found" },
      { status: 404 }
    );
  }

  const result = generateTeams(tournament.signups, tournament.teamCount);

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  // Create teams and assign signups within a transaction
  const teams = await prisma.$transaction(async (tx) => {
    const createdTeams = [];

    for (const team of result.teams) {
      const created = await tx.team.create({
        data: {
          tournamentId: id,
          name: team.name,
          orderIndex: team.orderIndex,
        },
      });

      // Update signups with team assignment
      for (const member of team.members) {
        await tx.signup.update({
          where: { id: member.id },
          data: { teamId: created.id },
        });
      }

      createdTeams.push(created);
    }

    await tx.tournament.update({
      where: { id },
      data: { status: "TEAMS_GENERATED" },
    });

    return createdTeams;
  });

  // Fetch full teams with members
  const fullTeams = await prisma.team.findMany({
    where: { tournamentId: id },
    include: { members: true },
    orderBy: { orderIndex: "asc" },
  });

  return NextResponse.json(fullTeams, { status: 201 });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  await prisma.$transaction(async (tx) => {
    // Clear teamId on all signups for this tournament
    await tx.signup.updateMany({
      where: { tournamentId: id },
      data: { teamId: null },
    });

    // Delete all teams
    await tx.team.deleteMany({
      where: { tournamentId: id },
    });

    // Reset tournament status
    await tx.tournament.update({
      where: { id },
      data: { status: "FULL" },
    });
  });

  return NextResponse.json({ success: true });
}
