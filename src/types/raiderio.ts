export interface RaiderioProfile {
  name: string;
  race: string;
  class: string;
  active_spec_name: string;
  active_spec_role: "DPS" | "HEALER" | "TANK";
  gender: string;
  faction: string;
  achievement_points: number;
  region: string;
  realm: string;
  profile_url: string;
  thumbnail_url: string;
  mythic_plus_scores_by_season: {
    season: string;
    scores: {
      all: number;
      dps: number;
      healer: number;
      tank: number;
    };
  }[];
}

export interface CharacterSearchResult {
  name: string;
  realm: string;
  region: string;
  className: string;
  specName: string;
  specRole: "DPS" | "HEALER" | "TANK";
  rating: number;
  profileUrl: string;
  thumbnailUrl: string;
}

export interface RaiderioSearchMatch {
  type: "character" | "guild" | "team";
  name: string;
  data: {
    id: number;
    name: string;
    displayName: string;
    region: {
      name: string;
      slug: string;
      short_name: string;
    };
    realm?: {
      name: string;
      slug: string;
    };
    class?: {
      id: number;
      name: string;
      slug: string;
    };
    path: string;
  };
}

export interface CharacterSuggestion {
  name: string;
  realm: string;
  realmSlug: string;
  region: string;
  className: string;
}
