export const WOW_CLASSES = [
  "Death Knight",
  "Demon Hunter",
  "Druid",
  "Evoker",
  "Hunter",
  "Mage",
  "Monk",
  "Paladin",
  "Priest",
  "Rogue",
  "Shaman",
  "Warlock",
  "Warrior",
] as const;

export type WowClass = (typeof WOW_CLASSES)[number];

export const BLOODLUST_CLASSES: WowClass[] = [
  "Mage",
  "Shaman",
  "Hunter",
  "Evoker",
];

export const TANK_CAPABLE_CLASSES: WowClass[] = [
  "Warrior",
  "Paladin",
  "Death Knight",
  "Monk",
  "Druid",
  "Demon Hunter",
];

export const HEALER_CAPABLE_CLASSES: WowClass[] = [
  "Priest",
  "Paladin",
  "Shaman",
  "Monk",
  "Druid",
  "Evoker",
];

export const CLASS_COLORS: Record<WowClass, string> = {
  "Death Knight": "#C41E3A",
  "Demon Hunter": "#A330C9",
  Druid: "#FF7C0A",
  Evoker: "#33937F",
  Hunter: "#AAD372",
  Mage: "#3FC7EB",
  Monk: "#00FF98",
  Paladin: "#F48CBA",
  Priest: "#FFFFFF",
  Rogue: "#FFF468",
  Shaman: "#0070DD",
  Warlock: "#8788EE",
  Warrior: "#C69B6D",
};

export const CURRENT_DUNGEONS = [
  "Ara-Kara, City of Echoes",
  "City of Threads",
  "Grim Batol",
  "Mists of Tirna Scithe",
  "Siege of Boralus",
  "Stonevault",
  "The Dawnbreaker",
  "The Necrotic Wake",
];
