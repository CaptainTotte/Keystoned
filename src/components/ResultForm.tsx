"use client";

import { useState } from "react";
import { CURRENT_DUNGEONS } from "@/lib/constants";

interface ResultFormProps {
  teams: { id: string; name: string }[];
  tournamentId: string;
  onResultAdded: () => void;
}

export default function ResultForm({
  teams,
  tournamentId,
  onResultAdded,
}: ResultFormProps) {
  const [teamId, setTeamId] = useState("");
  const [dungeonName, setDungeonName] = useState(CURRENT_DUNGEONS[0]);
  const [keystoneLevel, setKeystoneLevel] = useState(2);
  const [completed, setCompleted] = useState(true);
  const [timeSeconds, setTimeSeconds] = useState<number | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!teamId) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/tournaments/${tournamentId}/results`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId,
          dungeonName,
          keystoneLevel,
          completed,
          timeSeconds: timeSeconds === "" ? null : timeSeconds,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Kunde inte spara resultat");
      }

      // Reset form
      setTeamId("");
      setKeystoneLevel(2);
      setCompleted(true);
      setTimeSeconds("");
      onResultAdded();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Kunde inte spara resultat"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border border-gray-700 bg-gray-800 p-5"
    >
      <h3 className="text-lg font-bold text-white">Rapportera resultat</h3>

      <div>
        <label
          htmlFor="result-team"
          className="mb-1 block text-sm font-medium text-gray-300"
        >
          Lag
        </label>
        <select
          id="result-team"
          required
          value={teamId}
          onChange={(e) => setTeamId(e.target.value)}
          className="w-full rounded-lg border border-gray-700 bg-gray-700 px-3 py-2 text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="">Välj lag...</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="result-dungeon"
          className="mb-1 block text-sm font-medium text-gray-300"
        >
          Dungeon
        </label>
        <select
          id="result-dungeon"
          value={dungeonName}
          onChange={(e) => setDungeonName(e.target.value)}
          className="w-full rounded-lg border border-gray-700 bg-gray-700 px-3 py-2 text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          {CURRENT_DUNGEONS.map((dungeon) => (
            <option key={dungeon} value={dungeon}>
              {dungeon}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="result-level"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Nyckelstennivå
          </label>
          <input
            id="result-level"
            type="number"
            required
            min={2}
            value={keystoneLevel}
            onChange={(e) => setKeystoneLevel(Number(e.target.value))}
            className="w-full rounded-lg border border-gray-700 bg-gray-700 px-3 py-2 text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label
            htmlFor="result-time"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Tid (sekunder)
          </label>
          <input
            id="result-time"
            type="number"
            min={0}
            value={timeSeconds}
            onChange={(e) =>
              setTimeSeconds(e.target.value === "" ? "" : Number(e.target.value))
            }
            placeholder="Valfritt"
            className="w-full rounded-lg border border-gray-700 bg-gray-700 px-3 py-2 text-white placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-300">
        <input
          type="checkbox"
          checked={completed}
          onChange={(e) => setCompleted(e.target.checked)}
          className="h-4 w-4 rounded border-gray-600 bg-gray-700 text-indigo-500 focus:ring-indigo-500 focus:ring-offset-0"
        />
        Klarad i tid
      </label>

      {error && (
        <div className="rounded-lg border border-red-700 bg-red-900/30 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !teamId}
        className="w-full rounded-lg bg-indigo-600 px-6 py-2 font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Sparar..." : "Spara resultat"}
      </button>
    </form>
  );
}
