import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const tournaments = await prisma.tournament.findMany({
    orderBy: { startTime: "desc" },
    include: {
      _count: {
        select: { signups: true },
      },
    },
  });

  return NextResponse.json(tournaments);
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { name, description, teamCount, teamSize, startTime, durationMinutes } =
    body;

  if (!name || !teamCount || !startTime || !durationMinutes) {
    return NextResponse.json(
      { error: "Missing required fields: name, teamCount, startTime, durationMinutes" },
      { status: 400 }
    );
  }

  const tournament = await prisma.tournament.create({
    data: {
      name,
      description: description ?? null,
      teamCount,
      teamSize: teamSize ?? 5,
      startTime: new Date(startTime),
      durationMinutes,
    },
  });

  return NextResponse.json(tournament, { status: 201 });
}
