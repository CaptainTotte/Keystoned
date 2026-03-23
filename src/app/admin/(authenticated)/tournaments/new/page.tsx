"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TournamentForm from "@/components/TournamentForm";
import type { TournamentFormData } from "@/components/TournamentForm";

export default function NewTournamentPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(data: TournamentFormData) {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error || "Kunde inte skapa turnering");
      }

      router.push("/admin");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Kunde inte skapa turnering"
      );
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold text-white">
        Skapa ny turnering
      </h1>

      {error && (
        <div className="mb-6 rounded-lg border border-red-700 bg-red-900/30 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="rounded-lg border border-gray-700 bg-gray-900 p-6">
        <TournamentForm onSubmit={handleSubmit} isLoading={isLoading} />
      </div>
    </div>
  );
}
