// app/api/google-place-details/route.ts

import envConsts from "@/lib/utils/constants/env";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const placeId = req.nextUrl.searchParams.get("place_id");
  console.log("njbhvgcfxdfcgvhjkojihugcfx")
  const GOOGLE_API_KEY = envConsts.GOOGLE_MAP_API_KEY;

  if (!placeId) {
    return NextResponse.json({ error: "Missing place_id" }, { status: 400 });
  }

  const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${GOOGLE_API_KEY}`;

  const response = await fetch(url);
  const data = await response.json();

  return NextResponse.json(data);
}
