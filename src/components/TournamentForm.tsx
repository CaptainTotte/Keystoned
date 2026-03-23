"use client";

import { useState } from "react";

export interface TournamentFormData {
  name: string;
  description: string;
  teamCount: number;
  teamSize: number;
  startTime: string;
  durationMinutes: number;
}

interface TournamentFormProps {
  onSubmit: (data: TournamentFormData) => void;
  initialData?: Partial<TournamentFormData>;
  isLoading?: boolean;
}

export default function TournamentForm({
  onSubmit,
  initialData,
  isLoading = false,
}: TournamentFormProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [teamCount, setTeamCount] = useState(initialData?.teamCount ?? 4);
  const [teamSize, setTeamSize] = useState(initialData?.teamSize ?? 5);
  const [startTime, setStartTime] = useState(initialData?.startTime ?? "");
  const [durationMinutes, setDurationMinutes] = useState(
    initialData?.durationMinutes ?? 120
  );

  const totalSpots = teamCount * teamSize;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({
      name,
      description,
      teamCount,
      teamSize,
      startTime,
      durationMinutes,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="tournament-name"
          className="mb-1 block text-sm font-medium text-gray-300"
        >
          Turneringsnamn
        </label>
        <input
          id="tournament-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="T.ex. Nyckelstensturnering #1"
          className="w-full rounded-lg border border-gray-700 bg-gray-700 px-3 py-2 text-white placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label
          htmlFor="tournament-desc"
          className="mb-1 block text-sm font-medium text-gray-300"
        >
          Beskrivning
        </label>
        <textarea
          id="tournament-desc"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Valfri beskrivning..."
          className="w-full rounded-lg border border-gray-700 bg-gray-700 px-3 py-2 text-white placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="team-count"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Antal lag
          </label>
          <input
            id="team-count"
            type="number"
            required
            min={2}
            value={teamCount}
            onChange={(e) => setTeamCount(Number(e.target.value))}
            className="w-full rounded-lg border border-gray-700 bg-gray-700 px-3 py-2 text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label
            htmlFor="team-size"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Lagstorlek
          </label>
          <input
            id="team-size"
            type="number"
            required
            min={1}
            value={teamSize}
            onChange={(e) => setTeamSize(Number(e.target.value))}
            className="w-full rounded-lg border border-gray-700 bg-gray-700 px-3 py-2 text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="rounded-lg bg-gray-700/50 px-4 py-2 text-sm text-gray-300">
        Totalt antal platser:{" "}
        <span className="font-bold text-white">{totalSpots}</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="start-time"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Starttid
          </label>
          <input
            id="start-time"
            type="datetime-local"
            required
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full rounded-lg border border-gray-700 bg-gray-700 px-3 py-2 text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label
            htmlFor="duration"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Längd (minuter)
          </label>
          <input
            id="duration"
            type="number"
            required
            min={30}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))}
            className="w-full rounded-lg border border-gray-700 bg-gray-700 px-3 py-2 text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-lg bg-indigo-600 px-6 py-2.5 font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "Sparar..." : initialData ? "Uppdatera turnering" : "Skapa turnering"}
      </button>
    </form>
  );
}
