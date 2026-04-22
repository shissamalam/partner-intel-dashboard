import { NextRequest, NextResponse } from "next/server";
import { kv } from "@vercel/kv";
import {
  CachedIntelligence,
  PartnerSlug,
  kvKeyFor,
  kvUpdatedAtKeyFor,
  slugToName,
} from "@/lib/intelligence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: { partner: string } }
) {
  const slug = params.partner?.toLowerCase();

  if (!slug || !slugToName(slug)) {
    return NextResponse.json(
      { error: "invalid_partner", message: "Unknown partner slug." },
      { status: 400 }
    );
  }

  const partnerSlug = slug as PartnerSlug;
  const [data, updatedAt] = await Promise.all([
    kv.get<CachedIntelligence>(kvKeyFor(partnerSlug)),
    kv.get<string>(kvUpdatedAtKeyFor(partnerSlug)),
  ]);

  if (!data || !updatedAt) {
    return NextResponse.json(
      { error: "not_ready", message: "Intelligence not yet loaded for today." },
      { status: 503 }
    );
  }

  return NextResponse.json({
    data,
    updated_at: updatedAt,
    cached: true,
  });
}
