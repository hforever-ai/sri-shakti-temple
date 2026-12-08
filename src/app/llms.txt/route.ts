import { NextResponse } from "next/server";
import { getTempleIdentity } from "@/modules/core-cms/repositories/core.repository";
import { listDeities } from "@/modules/worship-pujas/repositories/worship.repository";

export const dynamic = "force-dynamic";

export async function GET() {
  const [identity, deities] = await Promise.all([getTempleIdentity(), listDeities("en")]);
  const text = [
    `# ${identity.name} — Carrollton, TX`,
    `> ${identity.tagline}`,
    "",
    `- Address: ${identity.address}`,
    `- Organization: ${identity.tax_status} (EIN: ${identity.ein})`,
    `- Head Priest & Pujas: ${identity.phone} (${identity.priest_email})`,
    `- Timezone: ${identity.timezone}`,
    "",
    "## Core Portals",
    "- /live — Live Darshan Stream, Virtual Diya/Bell/Flower Offerings & Aarti Lyrics",
    "- /needs — Two-Bucket Temple Needs (Bucket 1 Instant Money, Bucket 2 Split Physical Goods SST-XXXX)",
    "- /sponsorships — Daily Sankalp & Shakti Deep ($1/day)",
    "- /patrons — $1,000+ Founding Patron Tamrapatra Legacy Pages & Monthly Spotlights",
    "- /calendar — 2026-2027 Carrollton Panchang, Festivals & Free .ICS Feed",
    "- /pujas — Havans, Samskaras, Samagri & Booking Requests",
    "",
    `## All ${deities.length} Sacred Shrines`,
    ...deities.map((d) => `- ${d.name} (/deities/${d.slug}): ${d.mool_mantra_iast}`),
  ].join("\n");

  return new NextResponse(text + "\n", {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
