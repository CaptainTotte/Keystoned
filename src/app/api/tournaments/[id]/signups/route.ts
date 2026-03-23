import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const signups = await prisma.signup.findMany({
    where: { tournamentId: id },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(signups);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const {
    characterName,
    realm,
    region,
    className,
    specName,
    role,
    rating,
    profileUrl,
    thumbnailUrl,
  } = body;

  if (
    !characterName ||
    !realm ||
    !region ||
    !className ||
    !specName ||
    !role ||
    rating === undefined
  ) {
    return NextResponse.json(
      {
        error:
          "Missing required fields: characterName, realm, region, className, specName, role, rating",
      },
      { status: 400 }
    );
  }

  if (!["TANK", "HEALER", "DPS"].includes(role)) {
    return NextResponse.json(
      { error: "Invalid role. Must be TANK, HEALER, or DPS" },
      { status: 400 }
    );
  }

  const tournament = await prisma.tournament.findUnique({
    where: { id },
    include: {
      _count: { select: { signups: true } },
      signups: { select: { role: true } },
    },
  });

  if (!tournament) {
    return NextResponse.json(
      { error: "Tournament not found" },
      { status: 404 }
    );
  }

  if (tournament.status !== "OPEN") {
    return NextResponse.json(
      { error: "Tournament is not open for signups" },
      { status: 400 }
    );
  }

  const maxSignups = tournament.teamCount * tournament.teamSize;
  if (tournament._count.signups >= maxSignups) {
    return NextResponse.json(
      { error: "Tournament is full" },
      { status: 400 }
    );
  }

  // Validate role counts
  const roleCounts = {
    TANK: tournament.signups.filter((s) => s.role === "TANK").length,
    HEALER: tournament.signups.filter((s) => s.role === "HEALER").length,
    DPS: tournament.signups.filter((s) => s.role === "DPS").length,
  };

  const maxTanks = tournament.teamCount;
  const maxHealers = tournament.teamCount;
  const maxDps = tournament.teamCount * 3;

  if (role === "TANK" && roleCounts.TANK >= maxTanks) {
    return NextResponse.json(
      { error: `All tank spots are filled (${maxTanks}/${maxTanks})` },
      { status: 400 }
    );
  }
  if (role === "HEALER" && roleCounts.HEALER >= maxHealers) {
    return NextResponse.json(
      { error: `All healer spots are filled (${maxHealers}/${maxHealers})` },
      { status: 400 }
    );
  }
  if (role === "DPS" && roleCounts.DPS >= maxDps) {
    return NextResponse.json(
      { error: `All DPS spots are filled (${maxDps}/${maxDps})` },
      { status: 400 }
    );
  }

  const signup = await prisma.signup.create({
    data: {
      tournamentId: id,
      characterName,
      realm,
      region,
      className,
      specName,
      role,
      rating,
      profileUrl: profileUrl ?? null,
      thumbnailUrl: thumbnailUrl ?? null,
    },
  });

  return NextResponse.json(signup, { status: 201 });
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
  const signupId = searchParams.get("signupId");

  if (!signupId) {
    return NextResponse.json(
      { error: "Missing required query param: signupId" },
      { status: 400 }
    );
  }

  const { id } = await params;

  await prisma.signup.delete({
    where: { id: signupId, tournamentId: id },
  });

  return NextResponse.json({ success: true });
}
