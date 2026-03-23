"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { CharacterSearchResult, CharacterSuggestion } from "@/types/raiderio";
import { CLASS_COLORS } from "@/lib/constants";
import type { WowClass } from "@/lib/constants";

interface CharacterSearchProps {
  onCharacterFound: (data: CharacterSearchResult) => void;
}

export default function CharacterSearch({
  onCharacterFound,
}: CharacterSearchProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<CharacterSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CharacterSearchResult | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const doSearch = useCallback(async (term: string) => {
    if (term.length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    setIsSearching(true);
    try {
      const res = await fetch(`/api/raiderio?action=search&term=${encodeURIComponent(term)}`);
      const data: CharacterSuggestion[] = await res.json();
      setSuggestions(data);
      setShowDropdown(data.length > 0);
    } catch {
      setSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  function handleInputChange(value: string) {
    setQuery(value);
    setResult(null);
    setError(null);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(value), 300);
  }

  async function handleSelectSuggestion(suggestion: CharacterSuggestion) {
    setShowDropdown(false);
    setQuery(`${suggestion.name} - ${suggestion.realm}`);
    setIsLoadingProfile(true);
    setError(null);
    setResult(null);

    try {
      const params = new URLSearchParams({
        region: suggestion.region,
        realm: suggestion.realmSlug,
        name: suggestion.name,
      });
      const res = await fetch(`/api/raiderio?${params}`);
      if (!res.ok) throw new Error("Not found");

      const data: CharacterSearchResult = await res.json();
      setResult(data);
      onCharacterFound(data);
    } catch {
      setError("Kunde inte hamta karaktarsprofil");
    } finally {
      setIsLoadingProfile(false);
    }
  }

  const classColor =
    result && CLASS_COLORS[result.className as WowClass]
      ? CLASS_COLORS[result.className as WowClass]
      : "#FFFFFF";

  return (
    <div>
      <div className="relative" ref={dropdownRef}>
        <label
          htmlFor="char-search"
          className="mb-1 block text-sm font-medium text-gray-300"
        >
          Sok karaktar
        </label>
        <div className="relative">
          <input
            id="char-search"
            type="text"
            value={query}
            onChange={(e) => handleInputChange(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
            placeholder="Skriv karaktarsnamn..."
            autoComplete="off"
            className="w-full rounded-lg border border-gray-700 bg-gray-700 px-3 py-2 pl-10 text-white placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <svg
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {(isSearching || isLoadingProfile) && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-indigo-500" />
            </div>
          )}
        </div>

        {showDropdown && suggestions.length > 0 && (
          <div className="absolute z-50 mt-1 max-h-80 w-full overflow-auto rounded-lg border border-gray-600 bg-gray-800 shadow-xl">
            {suggestions.map((s, i) => {
              const color = CLASS_COLORS[s.className as WowClass] ?? "#FFFFFF";
              return (
                <button
                  key={`${s.name}-${s.realm}-${s.region}-${i}`}
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-gray-700"
                  onClick={() => handleSelectSuggestion(s)}
                >
                  <span className="text-xs uppercase tracking-wide text-gray-500 w-16 shrink-0">
                    Karaktar
                  </span>
                  <span style={{ color }} className="font-medium">
                    {s.name}
                  </span>
                  <span className="text-gray-400 text-sm">
                    {s.region.toUpperCase()}-{s.realm}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-700 bg-red-900/30 px-4 py-3 text-red-300">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-4 rounded-lg border border-gray-700 bg-gray-800 p-4">
          <div className="flex items-center gap-4">
            {result.thumbnailUrl && (
              <img
                src={result.thumbnailUrl}
                alt={result.name}
                className="h-16 w-16 rounded-lg border border-gray-600"
              />
            )}
            <div>
              <h3 className="text-lg font-bold text-white">
                {result.name}
                <span className="ml-2 text-sm font-normal text-gray-400">
                  {result.realm}-{result.region.toUpperCase()}
                </span>
              </h3>
              <p className="text-sm">
                <span style={{ color: classColor }} className="font-medium">
                  {result.className}
                </span>
                <span className="text-gray-400">
                  {" "}
                  &middot; {result.specName} &middot; {result.specRole}
                </span>
              </p>
              <p className="mt-1 text-sm text-gray-300">
                Rating:{" "}
                <span className="font-bold text-white">{result.rating}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
