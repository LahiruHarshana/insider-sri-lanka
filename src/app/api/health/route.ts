import { NextResponse } from "next/server";
import { getDatabaseStatus } from "@/lib/db/connection";
import { getCloudinaryStatus } from "@/lib/cloudinary/config";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "insider-sri-lanka",
    contentSource: "seed",
    database: getDatabaseStatus(),
    media: getCloudinaryStatus(),
  });
}
