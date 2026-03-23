"use client";

import { useState } from "react";
import type { CharacterSearchResult } from "@/types/raiderio";
import type { Role } from "@/types/index";
import {
  TANK_CAPABLE_CLASSES,
  HEALER_CAPABLE_CLASSES,
  CLASS_COLORS,
} from "@/lib/constants";
import type { WowClass } from "@/lib/constants";
import CharacterSearch from "@/components/CharacterSearch";

interface SignupFormProps {
  tournamentId: string;
  onSignupComplete: () => void;
}

const ROLES: Role[] = ["TANK", "HEALER", "DPS"];

const ROLE_LABELS: Record<Role, string> = {
  TANK: "Tank",
  HEALER: "Healer",
  DPS: "DPS",
};

function getAvailableRoles(className: string): Role[] {
  const available: Role[] = ["DPS"];
  if (TANK_CAPABLE_CLASSES.includes(className as WowClass)) {
    available.push("TANK");
  }
  if (HEALER_CAPABLE_CLASSES.includes(className as WowClass)) {
    available.push("HEALER");
  }
  return available;
}

export default function SignupForm({
  tournamentId,
  onSignupComplete,
}: SignupFormProps) {
  const [character, setCharacter] = useState<CharacterSearchResult | null>(
    null
  );
  const [role, setRole] = useState<Role>("DPS");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleCharacterFound(data: CharacterSearchResult) {
    setCharacter(data);
    setRole(data.specRole as Role);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!character) return;

    const availableRoles = getAvailableRoles(character.className);
    if (!availableRoles.includes(role)) {
      setError(
        `${character.className} kan inte spela som ${ROLE_LABELS[role]}`
      );
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/tournaments/${tournamentId}/signups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          characterName: character.name,
          realm: character.realm,
          region: character.region,
          className: character.className,
          specName: character.specName,
          role,
          rating: character.rating,
          profileUrl: character.profileUrl,
          thumbnailUrl: character.thumbnailUrl,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Anmälan misslyckades");
      }

      onSignupComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Anmälan misslyckades");
    } finally {
      setIsSubmitting(false);
    }
  }

  const availableRoles = character
    ? getAvailableRoles(character.className)
    : ROLES;
  const classColor =
    character && CLASS_COLORS[character.className as WowClass]
      ? CLASS_COLORS[character.className as WowClass]
      : "#FFFFFF";

  return (
    <div className="space-y-6">
      <CharacterSearch onCharacterFound={handleCharacterFound} />

      {character && (
        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-gray-700 bg-gray-800 p-6 space-y-4"
        >
          <h3 className="text-lg font-bold text-white">Bekräfta anmälan</h3>

          <div className="rounded-lg bg-gray-700/50 p-4">
            <p className="text-sm text-gray-300">
              <span className="font-medium text-white">{character.name}</span>
              <span className="text-gray-400">
                {" "}
                - {character.realm} ({character.region.toUpperCase()})
              </span>
            </p>
            <p className="mt-1 text-sm">
              <span style={{ color: classColor }} className="font-medium">
                {character.className}
              </span>
              <span className="text-gray-400"> &middot; {character.specName}</span>
            </p>
            <p className="mt-1 text-sm text-gray-300">
              Rating: <span className="font-bold text-white">{character.rating}</span>
            </p>
          </div>

          <div>
            <label
              htmlFor="role-select"
              className="mb-1 block text-sm font-medium text-gray-300"
            >
              Roll
            </label>
            <select
              id="role-select"
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="w-full rounded-lg border border-gray-700 bg-gray-700 px-3 py-2 text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {ROLES.map((r) => (
                <option key={r} value={r} disabled={!availableRoles.includes(r)}>
                  {ROLE_LABELS[r]}
                  {!availableRoles.includes(r) ? " (ej tillgänglig)" : ""}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="rounded-lg border border-red-700 bg-red-900/30 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-indigo-600 px-6 py-2 font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Anmäler..." : "Anmäl dig"}
          </button>
        </form>
      )}
    </div>
  );
}
