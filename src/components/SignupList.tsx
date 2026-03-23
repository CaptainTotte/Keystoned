"use client";

import type { SignupData } from "@/types/index";
import { CLASS_COLORS } from "@/lib/constants";
import type { WowClass } from "@/lib/constants";

interface SignupListProps {
  signups: SignupData[];
  totalSpots: number;
  isAdmin?: boolean;
  onRemove?: (signupId: string) => void;
}

const ROLE_BADGE_STYLES: Record<string, string> = {
  TANK: "bg-blue-600/20 text-blue-400 border-blue-600/40",
  HEALER: "bg-green-600/20 text-green-400 border-green-600/40",
  DPS: "bg-red-600/20 text-red-400 border-red-600/40",
};

const ROLE_LABELS: Record<string, string> = {
  TANK: "Tank",
  HEALER: "Healer",
  DPS: "DPS",
};

export default function SignupList({
  signups,
  totalSpots,
  isAdmin = false,
  onRemove,
}: SignupListProps) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Anmälda</h2>
        <span className="text-sm text-gray-400">
          {signups.length} / {totalSpots} platser fyllda
        </span>
      </div>

      {signups.length === 0 ? (
        <p className="text-gray-400">Inga anmälningar ännu.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-700 text-gray-400">
                <th className="px-3 py-2 font-medium">Karaktär</th>
                <th className="px-3 py-2 font-medium">Realm</th>
                <th className="px-3 py-2 font-medium">Klass</th>
                <th className="px-3 py-2 font-medium">Roll</th>
                <th className="px-3 py-2 font-medium text-right">Rating</th>
                {isAdmin && (
                  <th className="px-3 py-2 font-medium text-right">Åtgärd</th>
                )}
              </tr>
            </thead>
            <tbody>
              {signups.map((signup) => {
                const classColor =
                  CLASS_COLORS[signup.className as WowClass] ?? "#FFFFFF";
                const badgeStyle =
                  ROLE_BADGE_STYLES[signup.role] ?? ROLE_BADGE_STYLES.DPS;

                return (
                  <tr
                    key={signup.id}
                    className="border-b border-gray-700/50 hover:bg-gray-700/30"
                  >
                    <td className="px-3 py-2 font-medium text-white">
                      {signup.characterName}
                    </td>
                    <td className="px-3 py-2 text-gray-300">{signup.realm}</td>
                    <td className="px-3 py-2">
                      <span style={{ color: classColor }} className="font-medium">
                        {signup.className}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${badgeStyle}`}
                      >
                        {ROLE_LABELS[signup.role] ?? signup.role}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-gray-300">
                      {signup.rating}
                    </td>
                    {isAdmin && (
                      <td className="px-3 py-2 text-right">
                        <button
                          onClick={() => onRemove?.(signup.id)}
                          className="rounded px-2 py-1 text-xs text-red-400 transition hover:bg-red-900/30 hover:text-red-300"
                        >
                          Ta bort
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
