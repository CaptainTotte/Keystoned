import type { Signup } from "@/generated/prisma/client";
import { BLOODLUST_CLASSES } from "./constants";

interface GeneratedTeam {
  name: string;
  orderIndex: number;
  members: Signup[];
  averageRating: number;
  hasBloodlust: boolean;
}

interface GenerateResult {
  success: true;
  teams: GeneratedTeam[];
}

interface GenerateError {
  success: false;
  error: string;
}

function isBloodlustClass(className: string): boolean {
  return BLOODLUST_CLASSES.includes(className as (typeof BLOODLUST_CLASSES)[number]);
}

function avgRating(members: Signup[]): number {
  if (members.length === 0) return 0;
  return members.reduce((sum, m) => sum + m.rating, 0) / members.length;
}

function teamHasBloodlust(members: Signup[]): boolean {
  return members.some((m) => isBloodlustClass(m.className));
}

export function generateTeams(
  signups: Signup[],
  teamCount: number
): GenerateResult | GenerateError {
  const tanks = signups
    .filter((s) => s.role === "TANK")
    .sort((a, b) => b.rating - a.rating);
  const healers = signups
    .filter((s) => s.role === "HEALER")
    .sort((a, b) => b.rating - a.rating);
  const dps = signups
    .filter((s) => s.role === "DPS")
    .sort((a, b) => b.rating - a.rating);

  if (tanks.length < teamCount) {
    return {
      success: false,
      error: `Behover ${teamCount} tanks, men bara ${tanks.length} har signat upp som tank.`,
    };
  }
  if (healers.length < teamCount) {
    return {
      success: false,
      error: `Behover ${teamCount} healers, men bara ${healers.length} har signat upp som healer.`,
    };
  }
  const neededDps = teamCount * 3;
  if (dps.length < neededDps) {
    return {
      success: false,
      error: `Behover ${neededDps} DPS, men bara ${dps.length} har signat upp som DPS.`,
    };
  }

  // Initialize teams
  const teams: { members: Signup[] }[] = Array.from(
    { length: teamCount },
    () => ({ members: [] })
  );

  // Phase 1: Assign tanks (one per team, sorted by rating desc)
  for (let i = 0; i < teamCount; i++) {
    teams[i].members.push(tanks[i]);
  }

  // Phase 2: Assign healers - weakest team picks first
  const sortedHealers = [...healers];
  for (let i = 0; i < teamCount; i++) {
    const teamOrder = [...teams]
      .map((t, idx) => ({ idx, avg: avgRating(t.members) }))
      .sort((a, b) => a.avg - b.avg);

    // Find the team that hasn't got a healer yet, weakest first
    for (const { idx } of teamOrder) {
      const hasHealer = teams[idx].members.some((m) => m.role === "HEALER");
      if (!hasHealer && sortedHealers.length > 0) {
        teams[idx].members.push(sortedHealers.shift()!);
        break;
      }
    }
  }

  // Phase 3: Assign DPS with bloodlust awareness
  const remainingDps = [...dps];
  const bloodlustDps = remainingDps.filter((d) => isBloodlustClass(d.className));
  const nonBloodlustDps = remainingDps.filter((d) => !isBloodlustClass(d.className));

  // First, give teams without bloodlust a bloodlust DPS
  const teamsNeedingBl = teams
    .map((t, idx) => ({ idx, avg: avgRating(t.members), hasBl: teamHasBloodlust(t.members) }))
    .filter((t) => !t.hasBl)
    .sort((a, b) => a.avg - b.avg);

  const usedBlDps = new Set<string>();

  for (const { idx } of teamsNeedingBl) {
    if (bloodlustDps.length === 0) break;
    // Find best available bloodlust DPS not yet assigned
    const blDps = bloodlustDps.find((d) => !usedBlDps.has(d.id));
    if (blDps) {
      teams[idx].members.push(blDps);
      usedBlDps.add(blDps.id);
      bloodlustDps.splice(bloodlustDps.indexOf(blDps), 1);
    }
  }

  // Combine remaining DPS (unused bloodlust + non-bloodlust)
  const allRemainingDps = [
    ...bloodlustDps.filter((d) => !usedBlDps.has(d.id)),
    ...nonBloodlustDps,
  ].sort((a, b) => b.rating - a.rating);

  // Fill remaining DPS slots via snake draft
  while (allRemainingDps.length > 0) {
    // Sort teams by avg rating ascending (weakest picks first)
    const teamOrder = teams
      .map((t, idx) => ({ idx, avg: avgRating(t.members), dpsCount: t.members.filter((m) => m.role === "DPS").length }))
      .filter((t) => t.dpsCount < 3)
      .sort((a, b) => a.avg - b.avg);

    if (teamOrder.length === 0) break;

    const { idx } = teamOrder[0];
    teams[idx].members.push(allRemainingDps.shift()!);
  }

  // Build result
  const result: GeneratedTeam[] = teams.map((t, i) => ({
    name: `Lag ${i + 1}`,
    orderIndex: i,
    members: t.members,
    averageRating: Math.round(avgRating(t.members) * 10) / 10,
    hasBloodlust: teamHasBloodlust(t.members),
  }));

  return { success: true, teams: result };
}
