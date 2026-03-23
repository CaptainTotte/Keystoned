import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const results = await prisma.keystoneResult.findMany({
    where: { tournamentId: id },
    include: { team: true },
    orderBy: { createdAt: "asc" },
  });

  // Group by team
  const grouped: Record<
    string,
    { team: { id: string; name: string; orderIndex: number }; results: typeof results }
  > = {};

  for (const result of results) {
    if (!grouped[result.teamId]) {
      grouped[result.teamId] = {
        team: {
          id: result.team.id,
          name: result.team.name,
          orderIndex: result.team.orderIndex,
        },
        results: [],
      };
    }
    grouped[result.teamId].results.push(result);
  }

  return NextResponse.json(Object.values(grouped));
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { teamId, dungeonName, keystoneLevel, completed, timeSeconds } = body;

  if (!teamId || !dungeonName || keystoneLevel === undefined || completed === undefined) {
    return NextResponse.json(
      {
        error:
          "Missing required fields: teamId, dungeonName, keystoneLevel, completed",
      },
      { status: 400 }
    );
  }

  const result = await prisma.keystoneResult.create({
    data: {
      tournamentId: id,
      teamId,
      dungeonName,
      keystoneLevel,
      completed,
      timeSeconds: timeSeconds ?? null,
    },
  });

  return NextResponse.json(result, { status: 201 });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const resultId = searchParams.get("resultId");

  if (!resultId) {
    return NextResponse.json(
      { error: "Missing required query param: resultId" },
      { status: 400 }
    );
  }

  const { id } = await params;

  await prisma.keystoneResult.delete({
    where: { id: resultId, tournamentId: id },
  });

  return NextResponse.json({ success: true });
}
