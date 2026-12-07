import { NextResponse } from "next/server";
import { listPublishedHotels } from "@/features/hotels/repository";

export async function GET() {
  const hotels = await listPublishedHotels();
  return NextResponse.json(
    { hotels },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}