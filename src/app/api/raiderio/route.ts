import { NextResponse } from "next/server";
import { autocompleteCharacters, fetchCharacterProfile } from "@/lib/raiderio";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");

  // Autocomplete search: /api/raiderio?action=search&term=Tott
  if (action === "search") {
    const term = searchParams.get("term");
    if (!term || term.length < 2) {
      return NextResponse.json([]);
    }
    const suggestions = await autocompleteCharacters(term);
    return NextResponse.json(suggestions);
  }

  // Full profile fetch: /api/raiderio?region=eu&realm=draenor&name=Tott
  const region = searchParams.get("region");
  const realm = searchParams.get("realm");
  const name = searchParams.get("name");

  if (!region || !realm || !name) {
    return NextResponse.json(
      { error: "Missing required query params: region, realm, name" },
      { status: 400 }
    );
  }

  const result = await fetchCharacterProfile(region, realm, name);

  if (!result) {
    return NextResponse.json(
      { error: "Character not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(result);
}
