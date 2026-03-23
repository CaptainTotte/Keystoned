import type { Role, TournamentStatus } from "@/generated/prisma/enums";

export type { Role, TournamentStatus };

export interface TournamentWithCounts {
  id: string;
  name: string;
  description: string | null;
  teamCount: number;
  teamSize: number;
  startTime: string;
  durationMinutes: number;
  status: TournamentStatus;
  createdAt: string;
  updatedAt: string;
  _count: {
    signups: number;
  };
}

export interface SignupData {
  id: string;
  characterName: string;
  realm: string;
  region: string;
  className: string;
  specName: string;
  role: Role;
  rating: number;
  profileUrl: string | null;
  thumbnailUrl: string | null;
  teamId: string | null;
  createdAt: string;
}

export interface TeamWithMembers {
  id: string;
  name: string;
  orderIndex: number;
  members: SignupData[];
  averageRating: number;
  hasBloodlust: boolean;
}

export interface KeystoneResultData {
  id: string;
  teamId: string;
  dungeonName: string;
  keystoneLevel: number;
  completed: boolean;
  timeSeconds: number | null;
  createdAt: string;
}

export interface LeaderboardEntry {
  team: {
    id: string;
    name: string;
    orderIndex: number;
  };
  bestResult: KeystoneResultData | null;
  results: KeystoneResultData[];
}
