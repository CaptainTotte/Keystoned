import type {
  RaiderioProfile,
  CharacterSearchResult,
  RaiderioSearchMatch,
  CharacterSuggestion,
} from "@/types/raiderio";

export async function autocompleteCharacters(
  term: string
): Promise<CharacterSuggestion[]> {
  if (term.length < 2) return [];

  const url = `https://raider.io/api/search?term=${encodeURIComponent(term)}`;
  const res = await fetch(url);
  if (!res.ok) return [];

  const data: { matches: RaiderioSearchMatch[] } = await res.json();

  return data.matches
    .filter((m) => m.type === "character" && m.data.realm && m.data.class)
    .map((m) => ({
      name: m.data.name,
      realm: m.data.realm!.name,
      realmSlug: m.data.realm!.slug,
      region: m.data.region.slug,
      className: m.data.class!.name,
    }));
}

export async function fetchCharacterProfile(
  region: string,
  realm: string,
  name: string
): Promise<CharacterSearchResult | null> {
  const url = new URL("https://raider.io/api/v1/characters/profile");
  url.searchParams.set("region", region);
  url.searchParams.set("realm", realm);
  url.searchParams.set("name", name);
  url.searchParams.set("fields", "mythic_plus_scores_by_season:current");

  const res = await fetch(url.toString(), {
    next: { revalidate: 300 },
  });

  if (!res.ok) return null;

  const data: RaiderioProfile = await res.json();

  const rating =
    data.mythic_plus_scores_by_season?.[0]?.scores?.all ?? 0;

  return {
    name: data.name,
    realm: data.realm,
    region: data.region,
    className: data.class,
    specName: data.active_spec_name,
    specRole: data.active_spec_role,
    rating,
    profileUrl: data.profile_url,
    thumbnailUrl: data.thumbnail_url,
  };
}
